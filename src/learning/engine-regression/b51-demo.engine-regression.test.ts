/**
 * A-B51-4: the demonstration of one SIMULATED child under "v4.3-b51" (off by default, never real
 * children). Every step of the story is asserted on what the app stored or on the parent box as
 * it is rendered; a step that cannot be seen fails, or is named as not available. It shows that
 * the software follows the approved behaviour for this made-up child. It is NOT evidence that
 * the app helps real children learn.
 *
 * The child adds the tops and the bottoms. The first explanation does not fix it; the second,
 * different one does (with drafts off there is no "another way" activity for adding fractions,
 * so the second explanation is the only change of approach there). Drafts are off.
 *
 * KNOWN FAILURE, open question 343: step "5b" fails (seeds 20270301 and 20270302). After the
 * second explanation the journey asks mixed-number questions only (skill FR6-MIXED); the child
 * answers them, but today's counting rule (open question 343) counts FR6-ADDSUB only, so the lesson is
 * recorded as read, not taken part in, and the parent page leaves it out. Never loosen 5b: it
 * passes once the founder has decided the question and the rule follows.
 *
 * B51_DEMO_OUT=<file> also writes the story.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyBox } from "@/app/account/children/[childId]/learning/JourneyBox";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createChild } from "@/lib/learners";
import { giveAccountConsent } from "@/lib/consent";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { parentJourneyBoxes } from "@/learning/engine/parent-boxes";
import { parentUpdateWords } from "@/learning/engine/b51/parent-update-words";
import { tutorNextStep } from "@/learning/tutor";
import { anotherSceneFor } from "@/teaching/scenes";
import { syntheticChildren, type Child } from "../../../scripts/test-environment/synthetic-child";
import { repeatable, stableOrder } from "./__fixtures__/repeatable";
import { decode, didLines } from "./b51-d3-d5";
import { deliveredOf } from "./b51-slice1";
import {
  ANOTHER_WAY,
  EXPLANATION_A,
  EXPLANATION_B,
  NOTHING_TO_DO,
  type Delivery,
} from "./b51-slice1-checks";
import { ENGINE_VERSIONS, SEEDS } from "./standard";

const START = new Date("2027-03-01T07:00:00Z");
/** The question order: the first standard one, or B51_DEMO_SEED. */
const SEED = Number(process.env.B51_DEMO_SEED ?? SEEDS[0]);
const DAYS = 60;
const NAME = "Zinzi";
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const dayOf = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;

type Page = { day: number; text: string; did: string[] | null };
type Got = {
  day: number;
  right: boolean;
  mixUp: string | null;
  purpose: string;
  item: string;
  helped: boolean;
  category: string | null;
};

describe("A-B51-4 demonstration: one SIMULATED child, v4.3-b51", () => {
  const raw = testDb();
  const log: string[] = [];
  const pages: Page[] = [];
  let mixUp: string | null = null;
  let version = "";
  let delivered: Delivery[] = [];
  let answers: Got[] = [];
  let checkup: { mixUp: string | null; right: boolean; item: string }[] = [];
  let decisions: { kind: string; day: number }[] = [];

  beforeAll(async () => {
    const env = ENGINE_VERSIONS.find((e) => e.version === "v4.3-b51")!.env;
    Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
    resetConfigForTests();
    const restore = repeatable(SEED);
    try {
      const db = stableOrder(raw, "asc");
      await resetDb(db);
      await seedCurriculum(db);
      await founderApproveTestEnvironment(db, {
        TEST_ENVIRONMENT: "temporary",
        DATABASE_URL: process.env.TEST_DATABASE_URL,
      });
      restore.restart();
      const parent = await db.user.create({
        data: { email: "simulated-demo@example.com", emailVerified: true },
      });
      await giveAccountConsent(db, parent.id);
      const child = await createChild(db, parent.id, {
        nickname: NAME,
        gradeNumber: 6,
        avatarKey: "lion",
        pin: "1234",
        consent: true,
      });
      const skill = await db.diagnosticSkill.findFirstOrThrow({
        where: { code: SKILL },
        orderBy: { createdAt: "desc" },
      });
      await setClassTopic(db, child.id, skill.topicId, {
        gradeNumber: 6,
        allowDraftContent: false,
      });
      const learner = await db.learnerProfile.findUniqueOrThrow({
        where: { id: child.id },
        select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
      });
      // Stated openly in the report: if this ever changes, the story must be looked at again.
      expect(anotherSceneFor(SKILL, MIX, [])).toBeNull();
      const c: Child = {
        name: NAME,
        gap: { [MIX]: [EXPLANATION_B] },
        learner,
        taught: new Set(),
        headsUp: new Set(),
        newPictures: new Set(),
        withHelp: new Set(),
        log: [],
        parentId: parent.id,
      };
      const { act, day, opts } = syntheticChildren(db, START, { allowDraftContent: false });
      for (let d = 0; d < DAYS; d++) {
        for (let k = 0; k < 3; k++) {
          const now = day(d, k);
          const line = await act(c, await tutorNextStep(db, learner, opts(now)), now);
          if (line === null) break;
          log.push(`day ${d + 1}: ${line}`);
          // The made-up child understands only once the second explanation really reached them.
          const j = await raw.skillJourney.findFirst({
            where: { learnerProfileId: child.id, skillId: skill.id },
            orderBy: { startedOn: "asc" },
          });
          if (
            j &&
            (await deliveredOf(raw, j)).delivered.some(
              (x) => x.strategy === EXPLANATION_B && x.level !== "offered",
            )
          )
            c.taught.add(EXPLANATION_B);
        }
        const { boxesOf } = await parentJourneyBoxes(
          db,
          parent.id,
          child.id,
          NAME,
          todayInSA(day(d, 3)),
          { teachingEngine: true },
        );
        for (const b of boxesOf(SKILL, skill.name)) {
          const html = renderToStaticMarkup(createElement(JourneyBox, b));
          const text = decode(html);
          if (pages.at(-1)?.text !== text) pages.push({ day: d + 1, text, did: didLines(html) });
        }
      }
      const row = await raw.skillJourney.findFirstOrThrow({
        where: { learnerProfileId: child.id, skillId: skill.id },
        orderBy: { startedOn: "asc" },
        include: { decisions: { orderBy: { seq: "asc" } } },
      });
      mixUp = row.mixUp;
      version = row.rulesVersion;
      decisions = row.decisions.map((x) => ({ kind: x.kind, day: dayOf(x.decidedOn) }));
      const got = await deliveredOf(raw, row);
      expect(got.unreplayed).toBe(0);
      delivered = got.delivered;
      const attempts = await raw.attempt.findMany({
        where: { learnerProfileId: child.id },
        orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
        include: { practiceSession: { select: { kind: true, plan: true } } },
      });
      checkup = attempts
        .filter((a) => a.practiceSession.kind === "checkup" && a.skillId === skill.id)
        .map((a) => ({
          mixUp: a.misconceptionCode,
          right: a.isCorrect,
          item: JSON.stringify(a.shown),
        }));
      answers = attempts
        .filter((a) => a.skillJourneyId === row.id)
        .map((a) => {
          const plan = a.practiceSession.plan as {
            items: { purpose: string; hintBefore?: boolean; exampleShown?: boolean }[];
          };
          const item = plan.items[a.questionIndex];
          return {
            day: dayOf(a.answeredAt),
            right: a.isCorrect,
            mixUp: a.misconceptionCode,
            purpose: item.purpose,
            item: JSON.stringify(a.shown),
            helped: a.hintShown || a.exampleShown || !!item.hintBefore || !!item.exampleShown,
            category: a.category,
          };
        });
    } finally {
      restore();
    }
    if (process.env.B51_DEMO_OUT)
      writeFileSync(
        process.env.B51_DEMO_OUT,
        JSON.stringify(
          { log, mixUp, version, delivered, decisions, checkup, answers, pages },
          null,
          1,
        ),
      );
  }, 1_200_000);

  afterAll(async () => {
    for (const k of Object.keys(ENGINE_VERSIONS[0].env)) delete process.env[k];
    resetConfigForTests();
    await raw.$disconnect();
  });

  const first = (s: string) =>
    delivered.find((d) => d.strategy === s && d.level === "participation")?.day ?? Infinity;
  const alone = () => decisions.find((d) => d.kind === "independent_confirmed")?.day ?? Infinity;
  /** The day a different approach reached the child (read or taken part in; never only offered). */
  const adapted = () =>
    delivered.find(
      (d) => [ANOTHER_WAY, EXPLANATION_B].includes(d.strategy) && d.level !== "offered",
    )?.day ?? Infinity;

  it("1-2. the difficulty shows in the check-up, and the journey is about that mix-up", () => {
    expect(version).toBe("v4.3-b51");
    expect(checkup.filter((a) => a.mixUp === MIX).length).toBeGreaterThan(1);
    expect(mixUp).toBe(MIX);
  });

  it("3-4. the first explanation is given, and the child still struggles after it", () => {
    expect(first(EXPLANATION_A)).toBeLessThan(Infinity);
    const after = answers.filter((a) => a.day >= first(EXPLANATION_A) && a.day < adapted());
    expect(after.filter((a) => a.mixUp === MIX).length).toBeGreaterThan(1);
  });

  it("5a. the teaching then changes: a different explanation reaches the child, who answers questions that day", () => {
    expect(adapted()).toBeGreaterThan(first(EXPLANATION_A));
    expect(adapted()).toBeLessThan(Infinity);
    expect(
      answers.filter((a) => a.day === adapted() && a.purpose === "after-explain").length,
    ).toBeGreaterThan(0);
  });

  it("5b. KNOWN FAILURE (open question 343): that change is recorded as taken part in, and the parent page lists it", () => {
    expect(Math.min(first(ANOTHER_WAY), first(EXPLANATION_B))).toBe(adapted());
    expect(pages.at(-1)?.did).toHaveLength(2);
  });

  it("6. 'can do it alone' rests on fresh questions, without help, after the change", () => {
    expect(alone()).toBeGreaterThan(adapted());
    expect(alone()).toBeLessThan(Infinity);
    const proof = answers.filter(
      (a) => a.purpose === "check" && a.day > adapted() && a.day <= alone(),
    );
    const right = proof.filter((a) => a.right && !a.helped);
    expect(right.length).toBeGreaterThanOrEqual(5);
    expect(new Set(right.map((a) => a.day)).size).toBeGreaterThanOrEqual(2);
    // Fresh: shown once in the journey, and never in the check-up.
    for (const a of right) {
      expect(answers.filter((b) => b.item === a.item)).toHaveLength(1);
      expect(checkup.filter((b) => b.item === a.item)).toHaveLength(0);
    }
    expect(new Set(right.map((a) => a.category)).size).toBeGreaterThanOrEqual(2);
  });

  it("7. memory is checked later, not before day 7, and shown", () => {
    const later = answers.filter((a) => a.purpose === "later-check");
    expect(later.length).toBeGreaterThan(0);
    expect(Math.min(...later.map((a) => a.day))).toBeGreaterThanOrEqual(alone() + 7);
    // The answers themselves, not only the Brain's decision.
    expect(later.filter((a) => !a.right || a.helped)).toEqual([]);
    expect(decisions.map((d) => d.kind)).toContain("remembered");
  });

  it("8. transfer: NOT AVAILABLE in v4.3-b51 (only v4.4 has a transfer check): none is claimed", () => {
    expect(decisions.map((d) => d.kind)).not.toContain("transfer_shown");
    expect(answers.map((a) => a.purpose)).not.toContain("transfer");
  });

  it("9. the parent page follows the evidence on every day, and never says there is nothing to do", () => {
    expect(pages.length).toBeGreaterThan(3);
    for (const p of pages) expect(p.text).not.toContain(NOTHING_TO_DO);
    // Each day the page names exactly the teaching recorded as taken part in by then.
    const w = parentUpdateWords("en");
    const listed = (d: number) => {
      const took = new Set(
        delivered.filter((x) => x.level === "participation" && x.day <= d).map((x) => x.strategy),
      );
      const lines = [
        ...(took.has(EXPLANATION_A) ? [w.did["explanation-A"](NAME)] : []),
        ...(took.has(EXPLANATION_B) ? [w.did["explanation-B"](NAME)] : []),
        ...(took.has(ANOTHER_WAY) ? [w.did["another-way"](NAME)] : []),
      ];
      return lines.length ? lines : [w.didNothingYet(NAME)];
    };
    for (const p of pages) expect(p.did, `day ${p.day}`).toEqual(listed(p.day));
  });
});
