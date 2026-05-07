import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export default async function agentRoutes(fastify: FastifyInstance) {
  // All agent routes require authentication
  fastify.addHook('onRequest', fastify.authMiddleware);

  // GET /agents — list all agents for the user's organization
  fastify.get('/', async (request) => {
    const user = await prisma.user.findUnique({
      where: { supabaseId: request.user!.id },
    });

    if (!user) {
      return { agents: [] };
    }

    const agents = await prisma.agent.findMany({
      where: { organizationId: user.organizationId },
      orderBy: { createdAt: 'desc' },
    });

    return { agents };
  });

  // GET /agents/:id — get a single agent
  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const { id } = request.params;

    const agent = await prisma.agent.findUnique({
      where: { id },
      include: { user: { select: { name: true, email: true } } },
    });

    if (!agent) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    return { agent };
  });

  // POST /agents — create a new agent
  fastify.post<{
    Body: {
      name: string;
      type?: string;
      description?: string;
      config?: Record<string, unknown>;
    };
  }>('/', async (request, reply) => {
    const { name, type, description, config } = request.body;

    if (!name) {
      return reply.status(400).send({ error: 'Agent name is required' });
    }

    const user = await prisma.user.findUnique({
      where: { supabaseId: request.user!.id },
    });

    if (!user) {
      return reply.status(404).send({ error: 'User not found. Please set up your profile first.' });
    }

    const agent = await prisma.agent.create({
      data: {
        name,
        type: type || 'custom',
        description: description || null,
        config: config ? (config as any) : {},
        userId: user.id,
        organizationId: user.organizationId,
      },
    });

    return reply.status(201).send({ agent });
  });

  // PUT /agents/:id — update an agent
  fastify.put<{
    Params: { id: string };
    Body: {
      name?: string;
      type?: string;
      description?: string;
      status?: string;
      config?: Record<string, unknown>;
    };
  }>('/:id', async (request, reply) => {
    const { id } = request.params;
    const { name, type, description, status, config } = request.body;

    const existing = await prisma.agent.findUnique({ where: { id } });
    if (!existing) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    const agent = await prisma.agent.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(type !== undefined && { type }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
        ...(config !== undefined && { config: config as any }),
      },
    });

    // If status changed, notify the AI service
    if (status !== undefined && status !== existing.status) {
      const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      try {
        if (status === 'active') {
          await fetch(`${AI_SERVICE_URL}/agents/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              agent_id: agent.id,
              name: agent.name,
              type: agent.type,
              description: agent.description,
              config: agent.config,
            }),
          });
        } else {
          await fetch(`${AI_SERVICE_URL}/agents/stop`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ agent_id: agent.id }),
          });
        }
      } catch (err) {
        // AI service might be down — don't fail the request
        fastify.log.warn(`AI Service unreachable: ${err}`);
      }
    }

    return { agent };
  });

  // DELETE /agents/:id — delete an agent
  fastify.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const { id } = request.params;

    const existing = await prisma.agent.findUnique({ where: { id } });
    if (!existing) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    await prisma.agent.delete({ where: { id } });

    return { message: 'Agent deleted successfully' };
  });
}
