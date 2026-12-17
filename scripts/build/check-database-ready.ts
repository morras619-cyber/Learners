/**
 * Read-only: does the database already have every migration and the content this commit needs?
 * Used as the last step of the "Database changes" GitHub workflow (A2 preparation). Exit code 1
 * and the list of differences when it does not. Prints no address, login or password.
 *
 *   npx tsx scripts/build/check-database-ready.ts
 */
import { checkDatabaseFor } from "./database-readiness";

checkDatabaseFor(process.env)
  .then((r) => {
    if (!r.ready) {
      console.error(`Database NOT ready for this commit (${r.mode}):`);
      for (const p of r.problems) console.error(`  - ${p}`);
      process.exit(1);
    }
    console.log(`Database ready for this commit (${r.mode}).`);
  })
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
