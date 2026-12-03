/**
 * Make an existing, confirmed account an admin, or take admin away.
 *   npm run admin:grant -- person@example.com
 *   npm run admin:revoke -- person@example.com
 */
import { createDb } from "@/db/client";
import { setAdmin } from "@/lib/admins";
import { parseConfig } from "@/lib/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const [mode, email] = process.argv.slice(2);
  if (!email || (mode !== "grant" && mode !== "revoke")) {
    console.error("Usage: npm run admin:grant -- person@example.com  (or admin:revoke)");
    process.exit(1);
  }
  const db = createDb(parseConfig(process.env).databaseUrl);
  try {
    const user = await setAdmin(db, email, mode === "grant");
    console.log(`${user.email} is now: ${user.role}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
