import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export default async function workflowRoutes(fastify: FastifyInstance) {
  // Register internal routes that don't need user auth FIRST
  fastify.register(async function (internalFastify) {
    internalFastify.post<{ Params: { runId: string }, Body: { status: string, logs: any[] } }>(
      '/internal/runs/:runId',
      async (request, reply) => {
        const { runId } = request.params;
        const { status, logs } = request.body;

        try {
          const updateData: any = { status };
          if (logs) updateData.logs = logs;
          if (status === 'completed' || status === 'failed') {
            updateData.completedAt = new Date();
          }

          await prisma.workflowRun.update({
            where: { id: runId },
            data: updateData,
          });

          return { success: true };
        } catch (err) {
          internalFastify.log.error(`Failed to update workflow run: ${err}`);
          return reply.status(500).send({ error: 'Failed to update run' });
        }
      }
    );
  });

  // Then register protected routes in a separate scope
  fastify.register(async function (protectedFastify) {
    protectedFastify.addHook('onRequest', protectedFastify.authMiddleware);

    // GET /workflows — list all workflows for the user
    protectedFastify.get('/', async (request, reply) => {
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const workflows = await prisma.workflow.findMany({
      where: {
        organizationId: user.organizationId,
      },
      orderBy: { createdAt: 'desc' },
    });

    return { workflows };
  });

  // GET /workflows/:id — get a specific workflow
  protectedFastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const { id } = request.params;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const workflow = await prisma.workflow.findFirst({
      where: {
        id,
        organizationId: user.organizationId,
      },
    });

    if (!workflow) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    return { workflow };
  });

  // POST /workflows — create a new workflow
  protectedFastify.post<{
    Body: {
      name: string;
      description?: string;
      trigger?: string;
      steps?: any[];
    };
  }>('/', async (request, reply) => {
    const { name, description, trigger, steps } = request.body;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    if (!name) {
      return reply.status(400).send({ error: 'Name is required' });
    }

    const workflow = await prisma.workflow.create({
      data: {
        name,
        description,
        trigger: trigger || 'manual',
        status: 'draft',
        steps: (steps || []) as any,
        userId: user.id,
        organizationId: user.organizationId,
      },
    });

    return reply.status(201).send({ workflow });
  });

  // PUT /workflows/:id — update a workflow
  protectedFastify.put<{
    Params: { id: string };
    Body: {
      name?: string;
      description?: string;
      trigger?: string;
      status?: string;
      steps?: any[];
    };
  }>('/:id', async (request, reply) => {
    const { id } = request.params;
    const { name, description, trigger, status, steps } = request.body;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const existing = await prisma.workflow.findFirst({
      where: { id, organizationId: user.organizationId },
    });

    if (!existing) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    const workflow = await prisma.workflow.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(trigger !== undefined && { trigger }),
        ...(status !== undefined && { status }),
        ...(steps !== undefined && { steps: steps as any }),
      },
    });

    return { workflow };
  });

  // DELETE /workflows/:id — delete a workflow
  protectedFastify.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const { id } = request.params;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const existing = await prisma.workflow.findFirst({
      where: { id, organizationId: user.organizationId },
    });

    if (!existing) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    await prisma.workflow.delete({ where: { id } });

    return { message: 'Workflow deleted successfully' };
  });

  // GET /workflows/:id/runs — get execution history
  protectedFastify.get<{ Params: { id: string } }>('/:id/runs', async (request, reply) => {
    const { id } = request.params;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    // Validate workflow belongs to user
    const workflow = await prisma.workflow.findFirst({
      where: { id, organizationId: user.organizationId },
    });
    if (!workflow) return reply.status(404).send({ error: 'Workflow not found' });

    const runs = await prisma.workflowRun.findMany({
      where: { workflowId: id },
      orderBy: { startedAt: 'desc' },
    });
    return { runs };
  });

  // GET /workflows/runs/:runId — get a specific run
  protectedFastify.get<{ Params: { runId: string } }>('/runs/:runId', async (request, reply) => {
    const { runId } = request.params;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const run = await prisma.workflowRun.findUnique({
      where: { id: runId },
      include: { workflow: true },
    });

    if (!run || run.workflow.organizationId !== user.organizationId) {
      return reply.status(404).send({ error: 'Run not found' });
    }

    return { run };
  });

  // POST /workflows/:id/execute — run a workflow sequence
  protectedFastify.post<{ Params: { id: string } }>('/:id/execute', async (request, reply) => {
    const { id } = request.params;
    const authUser = request.user!;
    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } });
    if (!user) return reply.status(401).send({ error: 'User profile not found' });

    const workflow = await prisma.workflow.findFirst({
      where: { id, organizationId: user.organizationId },
    });

    if (!workflow) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    // Create a WorkflowRun record
    const run = await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: 'running',
        logs: [],
      },
    });

    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    // Provide a callback URL for the AI service to post updates back to us
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const callbackUrl = `${API_URL}/api/workflows/internal/runs/${run.id}`;

    try {
      const response = await fetch(`${AI_SERVICE_URL}/workflows/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow_id: workflow.id,
          run_id: run.id,
          name: workflow.name,
          steps: workflow.steps,
          callback_url: callbackUrl,
        }),
      });

      if (!response.ok) {
        await prisma.workflowRun.update({
          where: { id: run.id },
          data: { status: 'failed', completedAt: new Date() },
        });
        throw new Error('AI Service returned an error');
      }

      return { runId: run.id, message: 'Execution started' };
    } catch (err) {
      fastify.log.error(`Failed to execute workflow: ${err}`);
      await prisma.workflowRun.update({
        where: { id: run.id },
        data: { status: 'failed', completedAt: new Date() },
      });
      return reply.status(503).send({ error: 'Failed to start workflow execution' });
    }
  });

  });
}
