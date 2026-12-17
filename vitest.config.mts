import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

export default defineConfig({
  resolve: { alias },
  test: {
    coverage: { provider: "v8", include: ["src/lib/**", "src/curriculum/**", "src/db/**"] },
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
          exclude: ["**/*.db.test.ts", "**/node_modules/**"],
          environment: "node",
          // Some simulation and question-format checks are CPU-heavy. The 5-second default made
          // them fail when a busy machine ran them next to the db project (CI run for bc04439,
          // 17 December 2026), although nothing was wrong. A timeout only limits waiting time:
          // every assertion still runs.
          testTimeout: 30_000,
        },
      },
      {
        // Tests that use a real Postgres database (TEST_DATABASE_URL), run one file at a time.
        resolve: { alias },
        test: {
          name: "db",
          include: ["src/**/*.db.test.ts"],
          environment: "node",
          globalSetup: ["src/db/test-global-setup.ts"],
          // Emails are kept in memory in tests instead of being sent.
          env: { MAIL_TRANSPORT: "memory" },
          fileParallelism: false,
          testTimeout: 30_000,
          // Seeding the whole curriculum and every question file takes about a minute on a
          // slow machine, and grows as content is added.
          hookTimeout: 180_000,
        },
      },
    ],
  },
});
