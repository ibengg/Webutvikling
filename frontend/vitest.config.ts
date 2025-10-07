// frontend/vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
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
        'src/main.tsx',
        'src/vite-env.d.ts',
        '*.config.ts',
        '**/*.spec.tsx',
        '**/*.test.tsx',
        '**/*.spec.ts',
        '**/*.test.ts'
      ],
      thresholds: {
        branches: 75,
        lines: 80,
        functions: 75,
        statements: 80
      }
    },
    
    // Pool options for CI performance
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: process.env.CI === 'true'
      }
    },
    
    // Timeout settings
    testTimeout: 10000,
    hookTimeout: 20000,
    
    css: true,
    
    // Suppress console output in CI
    logHeapUsage: process.env.CI === 'true',
    silent: process.env.CI === 'true' ? false : false, // Keep false to see errors
  },
  
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@test": path.resolve(__dirname, "./src/test"),
    },
  },
});
