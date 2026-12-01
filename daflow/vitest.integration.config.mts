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
    // .env values, but variables already set in the shell (e.g. CI's DATABASE_URL) take precedence
    env: { ...loadEnv(mode, process.cwd(), ""), ...(process.env.DATABASE_URL && { DATABASE_URL: process.env.DATABASE_URL }), RATE_LIMIT_STORE: "postgres" },
    testTimeout: 30_000,
    fileParallelism: false,
  },
}));
