// backend/vitest.config.ts
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "src/test/",
        "*.config.ts",
        "dist/",
        "src/index.ts",
      ],
    },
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
      "@": path.resolve(__dirname, "./src"),
      "@test": path.resolve(__dirname, "./src/test"),
      graphql: path.resolve(__dirname, "./node_modules/graphql/index.mjs"),
    },
  },
});
