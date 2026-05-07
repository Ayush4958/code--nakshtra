import { FastifyInstance } from 'fastify';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export default async function chatRoutes(fastify: FastifyInstance) {
  // All chat routes require authentication
  fastify.addHook('onRequest', fastify.authMiddleware);

  // POST /api/chat — proxy chat to AI service
  fastify.post<{
    Body: {
      agent_id: string;
      message: string;
      agent_type?: string;
      agent_description?: string;
    };
  }>('/', async (request, reply) => {
    const { agent_id, message, agent_type, agent_description } = request.body;

    if (!agent_id || !message) {
      return reply.status(400).send({ error: 'agent_id and message are required' });
    }

    try {
      const response = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id,
          message,
          agent_type: agent_type || 'custom',
          agent_description: agent_description || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return reply.status(response.status).send({
          error: 'AI Service Error',
          message: (errorData as any).detail || 'Failed to get response from AI service',
        });
      }

      const data = await response.json();
      return data;
    } catch (err) {
      return reply.status(503).send({
        error: 'AI Service Unavailable',
        message: 'Could not connect to the AI service. Make sure it is running on port 8000.',
      });
    }
  });
}
