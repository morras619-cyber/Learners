/**
 * Temporary test environment (docs/test-environment.md): after the normal seed has created the
 * made-up demo family, this script (--password, then --rounds once the self-check has passed)
 * - replaces the demo parent's public demo password with the founder's private test password,
 * - locks the demo admin (random password nobody knows),
 * - opens one practice round per demo child with the two Smart Teaching Board demonstrations
 *   (Thabo in English, Anri in Afrikaans), shown first under "Carry on" on the phone.
 *
 * It refuses to run unless TEST_ENVIRONMENT=temporary and the database is on this machine, so it
 * can never touch a hosted database. It prints no password, PIN or link code.
 */
import { randomBytes } from "node:crypto";
import { createDb, type Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { parseConfig } from "@/lib/config";
import { hashPassword } from "@/lib/password";
import { LEVELS } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { createSession, templateVariant } from "@/practice/session";
import { DEMO_ADMIN_EMAIL, DEMO_PARENT_EMAIL } from "../../src/db/seed";

/** The two demonstrations, word for word as the generators write them. */
export const DEMONSTRATIONS = {
  en: ["4 pens cost R116. How many rand do 7 pens cost?", "What is 3/4 of 20?"],
  af: ["4 penne kos R116. Hoeveel rand kos 7 penne?", "Wat is 3/4 van 20?"],
} as const;
const CHILDREN = [
  ["Thabo", "en"],
  ["Anri", "af"],
] as const;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function refuseUnlessTemporary(env: Record<string, string | undefined>): string {
  if (env.TEST_ENVIRONMENT !== "temporary")
    throw new Error("Refusing: TEST_ENVIRONMENT=temporary is not set.");
  if (env.VERCEL || env.VERCEL_ENV) throw new Error("Refusing: this is a Vercel build.");
  const host = new URL(env.DATABASE_URL ?? "postgresql://missing").hostname;
  if (!LOCAL_HOSTS.has(host)) throw new Error("Refusing: the database is not on this machine.");
  const password = env.TEST_ENVIRONMENT_PASSWORD ?? "";
  if (password.length < 12) throw new Error("TEST_ENVIRONMENT_PASSWORD must have 12+ characters.");
  return password;
}

/**
 * One practice round with the pens question then the fraction question, word for word as the
 * demonstration needs, in the child's language. Returns the round's id.
 */
export async function openDemoRound(
  db: Db,
  child: { id: string; gradeNumber: number },
  language: "en" | "af",
): Promise<string> {
  const rate = await db.question.findFirstOrThrow({
    where: { objective: { code: "G6-T1-03-09" }, templateKey: "ratio-rate" },
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
  });
  const fraction = await db.question.findFirstOrThrow({
    where: { objective: { code: "G6-T2-05-04" }, templateKey: "fraction-of" },
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
  });
  const { topicId } = rate.objective;
  const learner = { id: child.id, gradeNumber: child.gradeNumber, language };
  const id = await createSession(db, learner, topicId, [rate, fraction], {
    rng: seededRng(1),
    size: 2,
    activity: "round",
    inOrder: true,
    allowDraftContent: true,
  });
  if (!id) throw new Error("No demonstration round could be opened.");
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const plan = s.plan as {
    items: { variants: unknown[]; level: number }[];
    level?: { level: number; streak: number };
  };
  const m = messagesFor(language);
  for (const [i, q] of [rate, fraction].entries()) {
    const want = DEMONSTRATIONS[language][i];
    let found = false;
    for (let seed = 1; seed < 400_000 && !found; seed++) {
      const v = templateVariant(q.templateKey!, q.params, 3, seededRng(seed), m);
      if (v.prompt !== want) continue;
      const rng = seededRng(seed + 1);
      plan.items[i].variants = LEVELS.map((l) =>
        l === 3 ? v : templateVariant(q.templateKey!, q.params, l, rng, m),
      );
      plan.items[i].level = 3;
      found = true;
    }
    if (!found) throw new Error(`The generator no longer makes "${want}".`);
  }
  plan.level = { level: 3, streak: 0 };
  await db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
  return id;
}

async function main() {
  const password = refuseUnlessTemporary(process.env);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing: production settings.");
  const db = createDb(cfg.databaseUrl);
  try {
    const parent = await db.user.findUniqueOrThrow({ where: { email: DEMO_PARENT_EMAIL } });
    if (process.argv.includes("--password")) {
      await db.account.updateMany({
        where: { userId: parent.id, providerId: "credential" },
        data: { password: await hashPassword(password) },
      });
      const admin = await db.user.findUnique({ where: { email: DEMO_ADMIN_EMAIL } });
      if (admin) {
        await db.account.updateMany({
          where: { userId: admin.id, providerId: "credential" },
          data: { password: await hashPassword(randomBytes(32).toString("hex")) },
        });
      }
      console.log("Demo parent: private test password set. Demo admin: locked.");
    }

    if (process.argv.includes("--rounds")) {
      for (const [nickname, language] of CHILDREN) {
        const child = await db.learnerProfile.findFirstOrThrow({
          where: { nickname, guardianLinks: { some: { userId: parent.id } } },
        });
        // Earlier unfinished rounds are closed so "Carry on" shows the demonstration first.
        await db.practiceSession.updateMany({
          where: { learnerProfileId: child.id, completedAt: null },
          data: { completedAt: new Date() },
        });
        await openDemoRound(db, child, language);
        console.log(`${nickname} (${language}): pens and fraction round ready.`);
      }
    }
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.endsWith("prepare.ts")) {
  main().catch((e) => {
    console.error(`Test environment setup failed: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  });
}
