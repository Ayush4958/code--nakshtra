import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import './types/fastify.d';
import { authMiddleware } from './middleware/auth';
import userRoutes from './routes/user';
import agentRoutes from './routes/agents';
import chatRoutes from './routes/chat';
import workflowRoutes from './routes/workflows';

const fastify = Fastify({
  logger: true,
});

// Register CORS
fastify.register(cors, {
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

// Register auth middleware as a decorator so routes can use it
fastify.decorate('authMiddleware', authMiddleware);

// Health check route (public)
fastify.get('/health', async () => {
  return {
    status: 'ok',
    service: 'FlowPilot API',
    timestamp: new Date().toISOString(),
  };
});

// Register route plugins
fastify.register(userRoutes, { prefix: '/api/user' });
fastify.register(agentRoutes, { prefix: '/api/agents' });
fastify.register(chatRoutes, { prefix: '/api/chat' });
fastify.register(workflowRoutes, { prefix: '/api/workflows' });

const start = async () => {
  try {
    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    fastify.log.info(`Server listening on ${fastify.server.address()}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
