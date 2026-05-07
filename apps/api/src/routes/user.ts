import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export default async function userRoutes(fastify: FastifyInstance) {
  // Add authentication middleware for all routes in this plugin
  fastify.addHook('onRequest', fastify.authMiddleware);

  fastify.get('/profile', async (request, reply) => {
    const authUser = request.user!; // from authMiddleware

    // Find user in database by supabaseId
    let user = await prisma.user.findUnique({
      where: { supabaseId: authUser.id },
      include: { organization: true },
    });

    if (!user) {
      // Also check if they exist by email (if they were created manually before)
      const existingEmailUser = await prisma.user.findUnique({
        where: { email: authUser.email },
      });

      if (existingEmailUser) {
        // Link them
        user = await prisma.user.update({
          where: { id: existingEmailUser.id },
          data: { supabaseId: authUser.id },
          include: { organization: true },
        });
      } else {
        // Create new user and organization for them
        const org = await prisma.organization.create({
          data: {
            name: 'My Organization',
          },
        });

        user = await prisma.user.create({
          data: {
            email: authUser.email,
            supabaseId: authUser.id,
            organizationId: org.id,
          },
          include: { organization: true },
        });
      }
    }

    return { user };
  });
}
