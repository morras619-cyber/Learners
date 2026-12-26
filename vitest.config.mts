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
          exclude: ["**/*.db.test.ts", "**/*.engine-regression.test.ts", "**/node_modules/**"],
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
      {
        // Engine regression (FD-0069, 22 December 2026; docs/standards/engine-regression-standard.md):
        // the cross-version suite for engines that are not the default (v4.4, v4.5) and their
        // preserved failing tests, unchanged. Not part of `npm run ci` or the CI db shards: run
        // with `npm run test:engines`. Same database setup as the db project.
        resolve: { alias },
        test: {
          name: "engine-regression",
          include: ["src/**/*.engine-regression.test.ts"],
          environment: "node",
          globalSetup: ["src/db/test-global-setup.ts"],
          env: { MAIL_TRANSPORT: "memory" },
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 180_000,
        },
      },
    ],
  },
});
