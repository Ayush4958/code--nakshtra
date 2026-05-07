import type { authMiddleware } from '../middleware/auth';

// Augment Fastify's types so all route files can access these
declare module 'fastify' {
  interface FastifyInstance {
    authMiddleware: typeof authMiddleware;
  }
  interface FastifyRequest {
    user?: {
      id: string;
      email: string;
    };
  }
}

export {};
