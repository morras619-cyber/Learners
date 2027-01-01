/**
 * Founder approval of the existing content (founder decision, 22 December 2026), from the
 * command line. Logic and rules: src/curriculum/approval.ts. The admin page
 * /admin/founder-approval does the same with one button.
 *
 *   npx tsx scripts/content/founder-approve.ts                       # dry run: what would change
 *   npx tsx scripts/content/founder-approve.ts --apply --admin founder@example.com \
 *     --confirm "I APPROVE AS FOUNDER"
 *
 * Local databases only: it refuses production settings, a Vercel build and any database that is
 * not on this machine, even for a dry run. A hosted database changes only through its approved
 * route (docs/deployment-safety.md); there the founder uses the admin page.
 * The admin must exist and have two-step login set up, as for any status change.
 */
import { createDb } from "@/db/client";
import { applyFounderApproval, planFounderApproval } from "@/curriculum/approval";
import { parseConfig } from "@/lib/config";
import { isLocalDatabase } from "@/lib/local-database";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

/** Refuse anything but a database on this machine, outside production and Vercel. */
export function refuseUnlessLocal(env: Record<string, string | undefined>): string {
  const cfg = parseConfig(env);
  if (cfg.isProduction) throw new Error("Refusing: production settings (APP_ENV=production).");
  if (env.VERCEL || env.VERCEL_ENV) throw new Error("Refusing: this is a Vercel build.");
  if (!isLocalDatabase(cfg.databaseUrl) || !isLocalDatabase(cfg.databaseUrlDirect))
    throw new Error("Refusing: the database is not on this machine (use the admin page there).");
  return cfg.databaseUrl;
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const db = createDb(refuseUnlessLocal(process.env));
  try {
    const plan = await planFounderApproval(db);
    console.log("Grade | Subject | Approved | To approve | Held | Other");
    for (const r of plan.counts)
      console.log(
        `${r.grade ?? "-"} | ${r.subject} | ${r.approved} | ${r.toApprove} | ${r.held} | ${r.other}`,
      );
    console.log(`\nHeld (${plan.held.reduce((a, h) => a + h.items, 0)} items):`);
    for (const h of plan.held) console.log(`  ${h.hold.kind} ${h.hold.key}: ${h.items} item(s)`);
    for (const h of plan.unmatched)
      console.log(`  WARNING: hold ${h.kind} ${h.key} matches nothing in this database.`);
    console.log(`\nWould approve ${plan.toApprove.length} items.`);
    if (!process.argv.includes("--apply")) {
      console.log("Dry run: nothing changed. Add --apply --admin <email> --confirm <phrase>.");
      return;
    }
    const email = arg("--admin");
    if (!email) throw new Error("--apply needs --admin <the admin's email>.");
    const admin = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (!admin) throw new Error("No such admin account.");
    const result = await applyFounderApproval(db, admin.id, { confirm: arg("--confirm") ?? "" });
    console.log(`Approved ${result.approved} items as founder; ${result.held} held.`);
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.endsWith("founder-approve.ts")) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  });
}
