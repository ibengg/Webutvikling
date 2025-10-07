// backend/vitest.config.ts
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    
    // Configure reporters based on environment
    reporters: process.env.CI 
      ? ['default', 'junit', 'json'] 
      : ['default'],
    
    // Output file for CI test results
    outputFile: {
      junit: './test-results/junit.xml',
      json: './test-results/results.json'
    },
    
    coverage: {
      provider: 'v8',
      reporter: process.env.CI
        ? ['text', 'json', 'html', 'lcov', 'json-summary']
        : ['text', 'html'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules/',
        'src/test/',
        '*.config.ts',
        'dist/',
        'src/index.ts',
        '**/*.spec.ts',
        '**/*.test.ts'
      ],
      // Optional: Add coverage thresholds for backend too
      thresholds: {
        branches: 70,
        lines: 75,
        functions: 70,
        statements: 75
      }
    },
    
    // Pool options for CI performance
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: process.env.CI === 'true' // Run tests in single fork in CI
      }
    },
    
    // Timeout settings
    testTimeout: 10000, // 10 seconds for individual tests
    hookTimeout: 20000, // 20 seconds for hooks
    
    deps: {
      optimizer: {
        ssr: {
          enabled: true,
          include: ["graphql", "type-graphql"],
        },
      },
    },
    
    server: {
      deps: {
        inline: ["graphql"],
      },
    },
  },
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@test': path.resolve(__dirname, './src/test'),
      'graphql': path.resolve(__dirname, './node_modules/graphql/index.mjs')
    }
  }
});

