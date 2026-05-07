import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export default async function workflowRoutes(fastify: FastifyInstance) {
  // All workflow routes require authentication
  fastify.addHook('onRequest', fastify.authMiddleware);

  // GET /workflows — list all workflows for the user
  fastify.get('/', async (request, reply) => {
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
  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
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
  fastify.post<{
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
  fastify.put<{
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
  fastify.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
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

  // POST /workflows/:id/execute — run a workflow sequence
  fastify.post<{ Params: { id: string } }>('/:id/execute', async (request, reply) => {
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

    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${AI_SERVICE_URL}/workflows/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow_id: workflow.id,
          name: workflow.name,
          steps: workflow.steps,
        }),
      });

      if (!response.ok) {
        throw new Error('AI Service returned an error');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      fastify.log.error(`Failed to execute workflow: ${err}`);
      return reply.status(503).send({ error: 'Failed to start workflow execution' });
    }
  });
}
