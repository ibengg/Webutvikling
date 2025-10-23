// e2e/global-setup.ts
import { chromium, FullConfig } from '@playwright/test';
import { execSync } from 'child_process';
import * as path from 'path';

// Import Prisma client from backend
async function getPrismaClient() {
  // Dynamic import to handle path resolution
  const { PrismaClient } = await import('../backend/node_modules/@prisma/client/index.js');
  return new PrismaClient({
    datasources: {
      db: {
        url: process.env.TEST_DATABASE_URL || 'postgresql://user:password@localhost:5432/movie_test',
      },
    },
  });
}

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting E2E global setup...');
  
  const prisma = await getPrismaClient();
  
  try {
    // 1. Setup test database
    console.log('📦 Setting up test database...');
    await setupTestDatabase(prisma);
    
    // 2. Run migrations (from backend directory)
    console.log('🔄 Running database migrations...');
    const backendPath = path.join(process.cwd(), 'backend');
    execSync('npx prisma migrate deploy', {
      cwd: backendPath,
      env: {
        ...process.env,
        DATABASE_URL: process.env.TEST_DATABASE_URL || 'postgresql://user:password@localhost:5432/movie_test',
      },
    });
    
    // 3. Seed test data
    console.log('🌱 Seeding test data...');
    await seedTestData(prisma);
    
    // 4. Store auth state if needed
    if (process.env.SETUP_AUTH) {
      console.log('🔐 Setting up authentication...');
      await setupAuthState(config);
    }
    
    console.log('✅ E2E global setup completed!');
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function setupTestDatabase(prisma: any) {
  // Clear existing data
  await prisma.$transaction([
    prisma.userMovie.deleteMany(),
    prisma.userFollows.deleteMany(),
    prisma.movie.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

async function seedTestData(prisma: any) {
  // Import bcrypt for password hashing
  const bcrypt = await import('bcrypt');
  const saltRounds = 10;
  
  // Create test users with properly hashed passwords
  const testUsers = await prisma.$transaction([
    prisma.user.create({
      data: {
        email: 'test@example.com',
        password: await bcrypt.hash('testpassword123', saltRounds),
        name: 'Test User',
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane@example.com',
        password: await bcrypt.hash('janepassword123', saltRounds),
        name: 'Jane Doe',
      },
    }),
    prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: await bcrypt.hash('adminpassword123', saltRounds),
        name: 'Admin User',
      },
    }),
  ]);

  // Create test movies
  const testMovies = await prisma.$transaction([
    // Popular movies
    prisma.movie.create({
      data: {
        tmdbId: 550,
        title: 'Fight Club',
        year: 1999,
        posterPath: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 680,
        title: 'Pulp Fiction',
        year: 1994,
        posterPath: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 13,
        title: 'Forrest Gump',
        year: 1994,
        posterPath: '/h5J4W4veyxMXDMjeNxZI46TsHOb.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 278,
        title: 'The Shawshank Redemption',
        year: 1994,
        posterPath: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 238,
        title: 'The Godfather',
        year: 1972,
        posterPath: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 424,
        title: "Schindler's List",
        year: 1993,
        posterPath: '/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 240,
        title: 'The Godfather: Part II',
        year: 1974,
        posterPath: '/hek3koDUyRQk7FIhPXsa6mT2Zc3.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 155,
        title: 'The Dark Knight',
        year: 2008,
        posterPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
      },
    }),
    // Recent movies for testing filters
    prisma.movie.create({
      data: {
        tmdbId: 76600,
        title: 'Avatar: The Way of Water',
        year: 2022,
        posterPath: '/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
      },
    }),
    prisma.movie.create({
      data: {
        tmdbId: 505642,
        title: 'Black Panther: Wakanda Forever',
        year: 2022,
        posterPath: '/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
      },
    }),
  ]);

  // Create user-movie relationships
  const [testUser, janeUser] = testUsers;
  const [fightClub, pulpFiction, forrestGump, shawshank, godfather] = testMovies;

  await prisma.$transaction([
    // Test user's watched movies
    prisma.userMovie.create({
      data: {
        userId: testUser.id,
        movieId: fightClub.id,
        status: 'WATCHED',
        rating: 5,
        review: 'Amazing movie with a great twist!',
        watchedAt: new Date('2024-01-15'),
      },
    }),
    prisma.userMovie.create({
      data: {
        userId: testUser.id,
        movieId: pulpFiction.id,
        status: 'WATCHED',
        rating: 4,
        review: 'Tarantino at his best',
        watchedAt: new Date('2024-02-20'),
      },
    }),
    // Test user's wishlist
    prisma.userMovie.create({
      data: {
        userId: testUser.id,
        movieId: godfather.id,
        status: 'WISHLIST',
      },
    }),
    // Jane's movies
    prisma.userMovie.create({
      data: {
        userId: janeUser.id,
        movieId: forrestGump.id,
        status: 'WATCHED',
        rating: 5,
        watchedAt: new Date('2024-03-10'),
      },
    }),
    prisma.userMovie.create({
      data: {
        userId: janeUser.id,
        movieId: shawshank.id,
        status: 'WISHLIST',
      },
    }),
  ]);

  // Create follow relationships
  await prisma.userFollows.create({
    data: {
      followerID: testUser.id,
      followingID: janeUser.id,
    },
  });

  console.log('✅ Test data seeded successfully');
}

async function setupAuthState(config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  try {
    // Navigate to login page
    await page.goto(`${config.projects[0].use?.baseURL || 'http://localhost:5173'}/login`);
    
    // Perform login
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'testpassword123');
    await page.click('[data-testid="login-button"]');
    
    // Wait for successful login
    await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {
      // Try alternative URL patterns
      return page.waitForURL('**/', { timeout: 10000 });
    });
    
    // Save storage state
    await page.context().storageState({ 
      path: path.join(__dirname, 'auth', 'user.json') 
    });
    
    console.log('✅ Authentication state saved');
  } catch (error) {
    console.error('Failed to setup auth state:', error);
  } finally {
    await browser.close();
  }
}

export default globalSetup;

async function setupAuthState(config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  try {
    // Navigate to login page
    await page.goto(`${config.projects[0].use.baseURL}/login`);
    
    // Perform login
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'testpassword123');
    await page.click('[data-testid="login-button"]');
    
    // Wait for successful login
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    
    // Save storage state
    await page.context().storageState({ 
      path: path.join(__dirname, 'auth', 'user.json') 
    });
    
    console.log('✅ Authentication state saved');
  } catch (error) {
    console.error('Failed to setup auth state:', error);
  } finally {
    await browser.close();
  }
}

export default globalSetup;
