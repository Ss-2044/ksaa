import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import path from "node:path";

/** Integration tests run against the real PostgreSQL in DATABASE_URL (each test creates & removes its own merchant). */
export default defineConfig(({ mode }) => ({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "server-only": path.resolve(import.meta.dirname, "tests/stubs/server-only.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    env: { ...loadEnv(mode, process.cwd(), ""), RATE_LIMIT_STORE: "postgres" },
    testTimeout: 30_000,
    fileParallelism: false,
  },
}));
