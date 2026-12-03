// Prisma settings. The database address comes from DATABASE_URL (see .env.example).
import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // No .env file (e.g. on Vercel or in CI): use the real environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
