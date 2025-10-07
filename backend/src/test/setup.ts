// backend/src/test/setup.ts
import "reflect-metadata";
import { beforeAll, afterAll, beforeEach, afterEach } from "vitest";

// Mock environment variables for testing
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
process.env.PORT = "4000";

// Global setup
beforeAll(() => {
  console.info("🧪 Starting test suite...");
});

afterAll(() => {
  console.info("✅ Test suite completed");
});

// Reset mocks before each test
beforeEach(() => {
  // Clear any mocked data or state
});

afterEach(() => {
  // Clean up after each test
});
