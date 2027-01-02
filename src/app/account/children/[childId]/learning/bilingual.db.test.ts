/**
 * OQ346, in the database, with made-up children only: real stored journeys (played through the
 * child's own sittings) shown by the parent's learning page in English and in Afrikaans, for old
 * "v4.3" and for "v4.3-b51" journeys. Same rows, same parts, same numbers; no English on the
 * Afrikaans page; the family check and a withdrawn consent hold in both languages.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
  wrongOf,
} from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting } from "@/learning/engine/sitting";
import { todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { withdrawAccountConsent } from "@/lib/consent";
import { ChildNotFoundError } from "@/lib/learners";
import { englishIn, numbersOf, partsOf, textsOf } from "./bilingual-check";
import { learningPageData } from "./learning-data";
import { LearningView } from "./LearningView";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-06-01T08:00:00Z");
const DAY = 86_400_000;

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const OLD = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" };
const B51 = { ...OLD, B51_SLICE1: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

const kinds = async (childId: string) =>
  (
    await db.learningDecision.findMany({
      where: { learnerProfileId: childId },
      orderBy: { seq: "asc" },
      select: { kind: true },
    })
  ).map((d) => d.kind as string);

/** A made-up child who comes back whenever a sitting is due, until `stop` or `days` have passed. */
async function live(
  nickname: string,
  right: (seen: string[]) => boolean,
  stop: (seen: string[]) => boolean,
  days = 120,
) {
  const f = await makeFamily(db, `${nickname.toLowerCase()}@example.com`, nickname);
  await checkupAnswers(db, f.childId, SKILL, START, { answers: 6, right: 0, days: 3, code: MIX });
  const skill = await skillRow(db, SKILL);
  let now = START;
  for (let n = 0; n < days; n++) {
    const seen = await kinds(f.childId);
    if (stop(seen)) break;
    const s = await startSkillSitting(db, f.learner, skill.id, now);
    if (s.ok)
      expect(
        await driveSitting(db, f.learner, s.sessionId, now, {
          answer: (q) => (right(seen) ? q.answer : wrongOf(q)),
        }),
      ).toBeNull();
    now = new Date(now.getTime() + DAY);
  }
  return { ...f, nickname, now, seen: await kinds(f.childId) };
}

async function pages(k: { parentId: string; childId: string; nickname: string; now: Date }) {
  const html = async (language: "en" | "af") => {
    const { hasJourneys, ...data } = await learningPageData(db, k.parentId, k.childId, {
      language,
      today: todayInSA(k.now),
      now: k.now,
      allowDraftContent: true,
      teachingEngine: true,
    });
    expect(hasJourneys).toBe(true);
    return renderToStaticMarkup(
      createElement(LearningView, { ...data, oneNextStep: true, pretendDay: null }),
    );
  };
  const en = await html("en");
  const af = await html("af");
  expect(englishIn(af, en, [k.nickname, "Wraggies"])).toEqual([]);
  expect(partsOf(af)).toEqual(partsOf(en));
  expect(numbersOf(textsOf(af))).toEqual(numbersOf(textsOf(en)));
  expect(textsOf(af).length).toBe(textsOf(en).length + 1); // its "draft wording" note
  // Never the engine's own notes, on either page.
  const notes = await db.learningDecision.findMany({
    where: { learnerProfileId: k.childId },
    select: { note: true },
  });
  for (const { note } of notes) for (const x of [en, af]) expect(x).not.toContain(note);
  return { en: textsOf(en).join(" "), af: textsOf(af).join(" ") };
}

describe.each([
  ["v4.3", OLD, false],
  ["v4.3-b51", B51, true],
])("real %s journeys in both languages", (_, settings, b51) => {
  beforeEach(() => set(settings));

  it("just started, then taught", async () => {
    const k = await live(
      "Ana",
      () => true,
      (seen) => seen.length > 0,
    );
    expect(k.seen).toContain("explanation_worked");
    const { af } = await pages(k);
    expect(af).toContain("Gewone breuke");
    expect(af).toContain("Ná die les het Ana die volgende paar vrae sonder hulp reg beantwoord.");
    expect(af.includes("Opdatering van Wraggies")).toBe(b51);
  });

  it("can do it alone, then remembered to the end", async () => {
    const alone = await live(
      "Ben",
      () => true,
      (s) => s.includes("independent_confirmed"),
    );
    expect((await pages(alone)).af).toContain("Ben het dit sonder hulp gedoen:");
    const kept = await live(
      "Cleo",
      () => true,
      (s) => s.filter((x) => x === "remembered").length === 2,
    );
    expect(kept.seen).toContain("remembered");
    expect((await pages(kept)).af).toContain("kon Cleo dit nog steeds sonder hulp doen.");
  });

  it("forgotten at the later check", async () => {
    const k = await live(
      "Dina",
      (s) => !s.includes("independent_confirmed"),
      (s) => s.includes("forgotten"),
    );
    expect(k.seen).toContain("forgotten");
    expect((await pages(k)).af).toContain("kon Dina dit nog nie sonder hulp doen nie.");
  });

  it("a request for help; then consent withdrawn", async () => {
    const k = await live(
      "Esi",
      () => false,
      (s) => s.includes("parent_suggested"),
    );
    expect(k.seen).toContain("parent_suggested");
    const { af } = await pages(k);
    expect(af).toContain(b51 ? "'n Versoek om hulp" : "Help asseblief hiermee");
    await withdrawAccountConsent(db, k.parentId);
    const after = await pages(k);
    if (b51) {
      expect(after.af).not.toMatch(/Versoek om hulp|Help asseblief|Probeer saam|Opdatering/);
      expect(after.af).toContain("Vir nou geen nuwe lesse oor hierdie deel nie.");
    }
  });

  it("stopped because the questions changed", async () => {
    const k = await live(
      "Fundi",
      () => true,
      (seen) => seen.length > 0,
    );
    await db.skillJourney.updateMany({
      where: { learnerProfileId: k.childId },
      data: { phase: "finished", closedReason: "questions_changed", finishedAt: k.now, open: null },
    });
    expect((await pages(k)).af).toContain("Vroeg gestop");
  });
});

describe("the family check, in both languages", () => {
  it("another family's parent gets nothing", async () => {
    set(B51);
    const k = await live(
      "Gugu",
      () => true,
      (seen) => seen.length > 0,
    );
    const other = await makeFamily(db, "other@example.com", "Hans");
    for (const language of ["en", "af"] as const)
      await expect(
        learningPageData(db, other.parentId, k.childId, {
          language,
          today: todayInSA(k.now),
          allowDraftContent: true,
          teachingEngine: true,
        }),
      ).rejects.toBeInstanceOf(ChildNotFoundError);
  });
});
