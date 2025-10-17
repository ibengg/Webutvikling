// backend/prisma/seed.ts

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.info('🌱 Starting seed...');

  // Create a test user
  const testPassword = await bcrypt.hash('Test1234!', 10);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {
      password: testPassword, // Update password if user exists
    },
    create: {
      email: 'test@example.com',
      password: testPassword,
      name: 'Test User',
    },
  });

  console.info('Created test user:', testUser);

  // Create another test user
  const demoPassword = await bcrypt.hash('Demo1234!', 10);
  
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {
      password: demoPassword, // Update password if user exists
    },
    create: {
      email: 'demo@example.com',
      password: demoPassword,
      name: 'Demo User',
    },
  });

  console.info('Created demo user:', demoUser);

  // Optionally, add some movies for the test user
  const movie1 = await prisma.movie.upsert({
    where: { tmdbId: 550 }, // Fight Club
    update: {},
    create: {
      tmdbId: 550,
      title: 'Fight Club',
      year: 1999,
      posterPath: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    },
  });

  const movie2 = await prisma.movie.upsert({
    where: { tmdbId: 155 }, // The Dark Knight
    update: {},
    create: {
      tmdbId: 155,
      title: 'The Dark Knight',
      year: 2008,
      posterPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    },
  });

  // Add movies to test user's lists
  await prisma.userMovie.upsert({
    where: {
      userId_movieId: {
        userId: testUser.id,
        movieId: movie1.id,
      },
    },
    update: {},
    create: {
      userId: testUser.id,
      movieId: movie1.id,
      status: 'WATCHED',
      rating: 5,
      review: 'Amazing movie!',
      watchedAt: new Date('2024-01-15'),
    },
  });

  await prisma.userMovie.upsert({
    where: {
      userId_movieId: {
        userId: testUser.id,
        movieId: movie2.id,
      },
    },
    update: {},
    create: {
      userId: testUser.id,
      movieId: movie2.id,
      status: 'WISHLIST',
    },
  });

  console.info('✅ Seed completed!');
  console.info('Test accounts:');
  console.info('  Email: test@example.com, Password: Test1234!');
  console.info('  Email: demo@example.com, Password: Demo1234!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
