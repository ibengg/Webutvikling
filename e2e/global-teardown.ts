// e2e/global-teardown.ts
import { FullConfig } from '@playwright/test';

async function getPrismaClient() {
  // Dynamic import to handle path resolution
  try {
    const { PrismaClient } = await import('../backend/node_modules/@prisma/client/index.js');
    return new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || 'postgresql://user:password@localhost:5432/movie_test',
        },
      },
    });
  } catch {
    // Fallback if Prisma is installed at root
    const { PrismaClient } = await import('@prisma/client');
    return new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || 'postgresql://user:password@localhost:5432/movie_test',
        },
      },
    });
  }
}

async function globalTeardown(config: FullConfig) {
  console.log('Starting E2E global teardown...');
  
  const prisma = await getPrismaClient();
  
  try {
    if (!process.env.KEEP_TEST_DATA) {
      // Clean up test data
      console.log('🗑️  Cleaning up test data...');
      await prisma.$transaction([
        prisma.userMovie.deleteMany(),
        prisma.userFollows.deleteMany(), 
        prisma.movie.deleteMany(),
        prisma.user.deleteMany(),
      ]);
    } else {
      console.log('Keeping test data as KEEP_TEST_DATA is set');
    }
    
    console.log('E2E global teardown completed!');
  } catch (error) {
    console.error('Global teardown failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

export default globalTeardown;
