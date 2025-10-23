// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';

config({ path: '.env.test' });

export default defineConfig({
  testDir: './e2e',
  testMatch: ['**/*.e2e.spec.ts', '**/*.e2e.test.ts'],
  testIgnore: ['**/*.vitest.*', '**/frontend/**', '**/backend/**'],
  
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: [
    {
      // Backend on port 3001 (matching your backend/.env)
      command: 'npm run dev',
      port: 3001,
      cwd: './backend',
      timeout: 120 * 1000,
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: 'test',
        DATABASE_URL: process.env.TEST_DATABASE_URL,
        PORT: '3001',  // Explicitly set to 3001
        JWT_SECRET: 'your-super-secret-jwt-key',
        TMDB_API_KEY: '8ecea9ec0530a822216d5cf73127cd5b',
      },
    },
    {
      // Frontend on port 5173
      command: 'npm run dev',
      port: 5173,
      cwd: './frontend',
      timeout: 120 * 1000,
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_URL: 'http://localhost:3001/graphql',  // Point to backend on 3001
      },
    },
  ],
});