/**
 * Temporary test environment (docs/test-environment.md): after the normal seed has created the
 * made-up demo family, this script (--password, then --rounds once the self-check has passed)
 * - replaces the demo parent's public demo password with the founder's private test password,
 * - locks the demo admin (random password nobody knows),
 * - opens one practice round per demo child with the two Smart Teaching Board demonstrations
 *   (Thabo in English, Anri in Afrikaans), shown first under "Carry on" on the phone,
 * - (--learners) adds made-up Grade 6 learners whose different evidence makes the Home screen's
 *   one "Start learning" button open different activities (founder direction, 18 December 2026),
 *   and prints what the button does for each. One of them (Thando) has nine made-up days of
 *   learning behind him, played through the real server functions, so "another way" is next.
 *   It also adds the made-up children of the three DRAFT teaching journeys (D1, D2, D3), each
 *   parked at explanation A, at explanation B, or ready to show improvement (journey-children.ts).
 *
 * - (--approve) applies the founder's approval of the existing content (founder decision,
 *   22 December 2026; src/curriculum/approval.ts) to this throwaway database, held items kept
 *   draft, so with ALLOW_DRAFT_CONTENT=false the environment shows what a paying family would.
 *   With drafts off (the release-candidate mode) the D1-D3 journey children are not added yet:
 *   their content is founder-approved (22 December 2026), but the engine still starts a v4.4
 *   journey only where draft content is allowed (src/learning/engine/store.ts, open).
 *
 * It refuses to run unless TEST_ENVIRONMENT=temporary and the database is on this machine, so it
 * can never touch a hosted database. It prints no password, PIN or link code.
 */
import { randomBytes } from "node:crypto";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { createDb, type Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { parseConfig, resetConfigForTests } from "@/lib/config";
import { hashPassword } from "@/lib/password";
import { LEVELS } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { createSession, templateVariant } from "@/practice/session";
import { createChild } from "@/lib/learners";
import { needsWelcome } from "@/learning/welcome";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { mixUpBlocked, mixUpKinds } from "@/learning/packs/grade6-fractions";
import checkKinds from "../../data/engine/grade6-fractions-check-kinds.json";
import { syntheticChildren, type Child } from "./synthetic-child";
import { JOURNEY_CHILDREN, JOURNEYS, parkJourneyChild } from "./journey-children";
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
/** The made-up demo PINs from the seed (src/db/seed.ts), for the summary table. */
const DEMO_LEARNER_PINS = [{ nickname: "Thabo", pin: "3579" }] as const;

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

/**
 * Made-up Grade 6 learners for the guided learning demonstration. Each has different evidence,
 * so the tutor recommends something different: a new learner gets a short discovery check-up;
 * a learner whose check-up showed the same mix-up three times over two days gets teaching; a
 * learner who clearly needs help with adding unlike fractions, and has not shown equivalent
 * fractions yet, first gets a short "look back" check-up on the earlier skills (P0.1).
 * PINs are made up and work only on a phone the demo parent linked.
 */
export const TUTOR_LEARNERS = [
  { nickname: "Lerato", language: "en", pin: "2580", avatarKey: "lion", evidence: "new" },
  { nickname: "Sipho", language: "en", pin: "1470", avatarKey: "elephant", evidence: "mix-up" },
  { nickname: "Marike", language: "af", pin: "3690", avatarKey: "giraffe", evidence: "mix-up" },
  { nickname: "Ayanda", language: "en", pin: "4812", avatarKey: "zebra", evidence: "look-back" },
  { nickname: "Thando", language: "en", pin: "5823", avatarKey: "lion", evidence: "another-way" },
] as const;

/**
 * Thando (teaching quality, founder 19 December 2026): the made-up child of the 30-day
 * walk-through whose comparing trouble (thinking of the top and bottom as whole numbers) a
 * different picture clears up. The environment plays his first nine days through the real
 * server functions (synthetic-child.ts), so on the phone today Wraggies offers "another way":
 * the number line scene, after three teaching sittings that did not help.
 */
export const THANDO = { name: "Thando", gap: { WHOLE_NUMBER_THINKING: ["FR-009"] } };
export async function playFirstDays(db: Db, learnerId: string, now: Date, days = 9) {
  // Day 1 began nine South African calendar days ago, at 09:00 there (07:00 UTC).
  const sa = new Date(now.getTime() + 2 * 3_600_000);
  const start = new Date(
    Date.UTC(sa.getUTCFullYear(), sa.getUTCMonth(), sa.getUTCDate(), 7) - days * DAY_MS,
  );
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const child: Child = {
    ...THANDO,
    learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
  };
  return syntheticChildren(db, start).live(child, days);
}

const DAY_MS = 86_400_000;

/**
 * Thando's days are played under engine v4.3, as before RETEACH_V44 was switched on in the test
 * environment (22 December 2026): his journey keeps the rules it started with, so "another way"
 * is still next. Under v4.4 the same answers end in "a grown-up can help" (one round of A and B).
 */
async function asV43<T>(f: () => Promise<T>): Promise<T> {
  const was = process.env.RETEACH_V44;
  process.env.RETEACH_V44 = "false";
  resetConfigForTests();
  try {
    return await f();
  } finally {
    if (was === undefined) delete process.env.RETEACH_V44;
    else process.env.RETEACH_V44 = was;
    resetConfigForTests();
  }
}

/**
 * Made-up check-up answers that make one fractions mix-up "likely" (the same mix-up three times,
 * over two days), as the tutor's own tests do (src/learning/tutor.db.test.ts).
 */
export async function seedLikelyMixUp(
  db: Db,
  learnerId: string,
  now: Date,
  /** Which mix-up, and the days of the wrong answers (6 answers over 2 days: "needs help"). */
  o: { code?: string; days?: number[] } = {},
) {
  const code = o.code ?? Object.keys(checkKinds.mixUps).filter((c) => mixUpBlocked(c) === null)[0];
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: mixUpKinds(code).kinds[0].skill },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const at = (day: number) => new Date(now.getTime() + day * DAY_MS);
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: at(-2),
    },
  });
  for (const [k, day] of (o.days ?? [-3, -3, -2]).entries()) {
    const item = items[k % items.length];
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: item.objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: false,
        diagnosticItemId: item.id,
        skillId: skill.id,
        category: item.category,
        misconceptionCode: code,
        answeredAt: at(day),
      },
    });
  }
}

/** What the one button does, in plain words (for the run's summary). */
export function describeStep(next: TutorStep): string {
  switch (next.kind) {
    case "checkup":
      if (next.resume) return "carries on the check-up";
      return next.why === "look_back"
        ? "a short look-back check-up on the earlier skills (equivalent fractions), then teaching"
        : `starts a short check-up (${next.why})`;
    case "journey":
      return `teaching journey (${next.why}): lesson, then questions with help`;
    case "step":
      return `planned step: ${next.step}`;
    case "practice":
      return `extra practice until ${next.on ?? "later"}`;
    case "rest":
      return next.why === "well_done"
        ? "well done: a check-up again a week later"
        : next.why === "grown_up"
          ? "a grown-up can help: the mix-up rests for now"
          : "done for today";
    default:
      return "nothing for this grade yet";
  }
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

    if (process.argv.includes("--approve")) {
      const r = await founderApproveTestEnvironment(db, process.env);
      console.log(
        `Founder approval (22 December 2026) applied: ${r.approved} items approved, ${r.held} held as draft.`,
      );
    }

    if (process.argv.includes("--learners")) {
      const opts = { allowDraftContent: true, now: new Date() };
      for (const l of TUTOR_LEARNERS) {
        let child = await db.learnerProfile.findFirst({
          where: { nickname: l.nickname, guardianLinks: { some: { userId: parent.id } } },
        });
        if (!child) {
          child = await createChild(db, parent.id, {
            nickname: l.nickname,
            gradeNumber: 6,
            avatarKey: l.avatarKey,
            language: l.language,
            homeLanguage: l.language,
            pin: l.pin,
            consent: true,
          });
          if (l.evidence === "mix-up") await seedLikelyMixUp(db, child.id, opts.now);
          const id = child.id;
          if (l.evidence === "another-way") await asV43(() => playFirstDays(db, id, opts.now));
          if (l.evidence === "look-back")
            await seedLikelyMixUp(db, child.id, opts.now, {
              code: "NO_COMMON_DENOMINATOR",
              days: [-3, -3, -3, -2, -2, -2],
            });
        }
      }
      // The three teaching journeys (D1, D2, D3), each at A, B and C (journey-children.ts). Only
      // where draft content is shown for now: the engine starts their v4.4 journeys only there
      // (src/learning/engine/store.ts), although the founder approved D1-D3 for the release
      // candidate on 22 December 2026.
      const journeyChildren = cfg.allowDraftContent ? JOURNEY_CHILDREN : [];
      for (const l of journeyChildren) {
        const found = await db.learnerProfile.findFirst({
          where: { nickname: l.nickname, guardianLinks: { some: { userId: parent.id } } },
        });
        if (found) continue;
        const child = await createChild(db, parent.id, {
          nickname: l.nickname,
          gradeNumber: JOURNEYS[l.journey].grade,
          avatarKey: l.avatarKey,
          language: l.language,
          homeLanguage: l.language,
          pin: l.pin,
          consent: true,
        });
        await parkJourneyChild(db, child.id, l.journey, l.point, opts.now);
      }
      // Only the new learner gets the welcome; everyone else has already met their buddy.
      await db.learnerProfile.updateMany({
        where: {
          guardianLinks: { some: { userId: parent.id } },
          nickname: {
            notIn: TUTOR_LEARNERS.filter((l) => l.evidence === "new").map((l) => l.nickname),
          },
          welcomedAt: null,
        },
        data: { welcomedAt: opts.now },
      });
      // What the button does now, for every Grade 6 learner in the demo family.
      const sixes = await db.learnerProfile.findMany({
        where: {
          gradeNumber: 6,
          guardianLinks: { some: { userId: parent.id } },
          // The journey children are listed below: they use their journey card on Home.
          nickname: { notIn: JOURNEY_CHILDREN.map((l) => l.nickname) },
        },
        orderBy: { nickname: "asc" },
      });
      for (const c of sixes) {
        // What the button does with this environment's own content setting.
        const next = await tutorNextStep(db, c, {
          ...opts,
          allowDraftContent: cfg.allowDraftContent,
        });
        const hello = (await needsWelcome(db, c, opts.now))
          ? "the welcome (buddy, subject picks, a few questions, a game, a look around), then "
          : "";
        const pin = [...TUTOR_LEARNERS, ...DEMO_LEARNER_PINS].find(
          (x) => x.nickname === c.nickname,
        )?.pin;
        const another =
          c.nickname === THANDO.name && next.kind === "journey"
            ? ". Today: another way (a different picture, the number line), after three sittings that did not help"
            : "";
        console.log(
          `| ${c.nickname} | ${c.language === "af" ? "Afrikaans" : "English"} | ${pin ?? "-"} | ${hello}${describeStep(next)}${another} |`,
        );
      }
      // The teaching-journey children: where each one's journey stands today.
      const POINT = {
        A: "check-up showed the gap: explanation A next",
        B: "explanation A did not help yet: explanation B (another way) next",
        C: "explanation B given: fresh questions today to show improvement",
        N: "no learning yet: engine v4.5, the first check-up leads straight to teaching today",
      } as const;
      for (const l of journeyChildren) {
        console.log(
          `| ${l.nickname} | ${l.language === "af" ? "Afrikaans" : "English"} | ${l.pin} | ${l.journey} ${JOURNEYS[l.journey].name} (DRAFT): ${POINT[l.point]} |`,
        );
      }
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
