import 'dotenv/config';
import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ DATABASE_URL is not set in .env');
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Testing Database Connection...');

  try {
    // 1. Create a dummy organization
    const org = await prisma.organization.create({
      data: {
        name: 'FlowPilot Demo Org',
      },
    });
    console.log('✅ Created Organization:', org.name, org.id);

    // 2. Create a dummy user
    const user = await prisma.user.create({
      data: {
        email: `demo-${Date.now()}@flowpilot.ai`,
        name: 'Demo User',
        organizationId: org.id,
      },
    });
    console.log('✅ Created User:', user.name, user.email);

    // 3. Fetch it back to verify
    const fetchedOrg = await prisma.organization.findUnique({
      where: { id: org.id },
      include: { users: true },
    });

    if (fetchedOrg && fetchedOrg.users.length > 0) {
      console.log('✅ Successfully fetched Organization with nested Users.');
      console.log('All Database tests passed!');
    } else {
      console.error('❌ Failed to fetch nested records.');
    }

  } catch (e) {
    console.error('❌ Database connection or query failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
