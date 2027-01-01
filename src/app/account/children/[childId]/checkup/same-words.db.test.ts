/**
 * One skill, one word (walk review of 26 December 2026, M4): the parent's progress, learning and
 * check-up pages say the same of the same skill, in both languages. And after a first day the
 * parent reads what was done, beside "We don't know yet" (H1, M6). Real database, made-up children.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "", language: "en" }));
vi.mock("server-only", () => ({}));
// The engine's own test view (never in the real app) has words of its own.
vi.mock("../learning/EngineTestView", () => ({ EngineTestView: () => null }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("@/lib/parent-language", () => ({ parentLanguage: async () => state.language }));
vi.mock("@/db/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: "p@example.test", role: "parent" }),
}));

import { asked, renderPage } from "@/app/kids/__fixtures__/render-page";
import { parentProgress } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { topicDiagnosis } from "@/diagnosis/report";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { learningPageData } from "../learning/learning-data";
import { LearningView } from "../learning/LearningView";
import { PlainAnswer } from "../progress/ProgressParts";
import { progressWords } from "../progress/progress-words";
import CheckupReportPage from "./page";

const db = testDb();
state.db = db;
const now = new Date();
function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "false");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => switchTo(true));
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family() {
  const f = await makeFamily(db, `same-words-${++made}@example.test`, "Lindi");
  state.parentId = f.parentId;
  return f;
}
const SKILLS = ["FR6-EQUIV", "FR6-COMPARE", "FR6-ADDSUB"];
const page = (childId: string) =>
  // The page's own frame is around the part that is read from the database.
  renderPage(
    asked(CheckupReportPage({ params: Promise.resolve({ childId }) } as never)).props.children,
  );
const text = (html: string) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replace(/\s+/g, " ");
/** What is on the page before anything is opened. */
const seen = (html: string) =>
  text(html.replace(/<\/summary>[\s\S]*?<\/details>/g, "</summary></details>"));

describe.each(["en", "af"] as const)("the parent's pages (%s)", (language) => {
  beforeEach(() => void (state.language = language));
  const opts = { language, allowDraftContent: true, teachingEngine: false, now };

  it("the same skill has the same word on progress, learning and check-up", async () => {
    const f = await family();
    // One skill all right over many days, one half right, one mostly wrong.
    for (const [i, right] of [16, 9, 2].entries())
      await checkupAnswers(db, f.childId, SKILLS[i], now, { answers: 16, right, days: 5 });
    const p = await parentProgress(db, f.parentId, f.childId, opts);
    const items = p.subjects.flatMap((s) => s.items);
    const report = await page(f.childId);
    const data = await learningPageData(db, f.parentId, f.childId, {
      ...opts,
      today: now.toISOString().slice(0, 10),
    });
    const learning = renderToStaticMarkup(
      createElement(LearningView, { ...data, oneNextStep: true, pretendDay: null }),
    );
    const { group } = progressWords(language);
    const groups = new Set<string>();
    for (const code of SKILLS) {
      const id = (await skillRow(db, code)).id;
      const item = items.find((x) => x.id === id)!;
      groups.add(item.group);
      const row = report.match(new RegExp(`data-skill="${code}"[\\s\\S]*?</li>`))?.[0] ?? "";
      expect(row).toContain(`data-group="${item.group}"`);
      expect(text(row)).toContain(group[item.group]);
      const skill = data.topics.flatMap((t) => t.skills).findIndex((s) => s.code === code);
      const box = learning.split('data-testid="brain-skill"')[skill + 1];
      expect(text(box.split("</summary>")[0])).toContain(group[item.group]);
    }
    // Where the page has a word for the skill, the suggestion stays.
    expect(report).toContain('data-testid="work-on-next"');
    // The made-up answers really differ, or this would prove nothing.
    expect(groups.size).toBeGreaterThan(1);
    // The words that contradicted the other pages are gone, also behind the folds.
    const old =
      language === "af"
        ? /Sterk|Ontwikkel nog|Begin dit regkry|genoeg bewyse/
        : /Strong|Still developing|Getting it|Needs help|enough evidence yet/;
    expect(text(report)).not.toMatch(old);
    expect(text(learning)).not.toMatch(old);
    expect(seen(report)).not.toMatch(/%|master|proven|struggl|sukkel/i);
  }, 240_000);

  it("after one day: that it was done and how much, that we don't know yet, and what is next", async () => {
    const f = await family();
    await checkupAnswers(db, f.childId, "FR6-EQUIV", now, { answers: 6, right: 0, days: 1 });
    const p = await parentProgress(db, f.parentId, f.childId, opts);
    expect(p.checkups).toMatchObject([{ times: 1, questions: 6 }]);
    expect(p.activity).toMatchObject({ questions: 6 });
    const { group } = progressWords(language);
    const report = seen(await page(f.childId));
    expect(report).toMatch(
      language === "af" ? /toets-jouself gedoen: 6 vrae/ : /check-up on .*: 6 questions/,
    );
    expect(report).toContain(group.unknown);
    expect(report).toContain(language === "af" ? "Volgende:" : "Next:");
    const answer = text(renderToStaticMarkup(createElement(PlainAnswer, { p })));
    expect(answer).toContain(group.unknown);
    // Told once, with the check-up they were in; not also as "6 questions in Mathematics".
    expect(answer).toMatch(
      language === "af"
        ? /: 6 vrae oor Gewone breuke \(toets-jouself\)\./
        : /: 6 questions on Common fractions \(check-up\)\./,
    );
    expect(answer.match(/6 (questions (on|in)|vrae (oor|in))/g)).toHaveLength(1);
    // Nor is there anything to try for a skill of which the page says that we don't know yet.
    const try5 = await family();
    await checkupAnswers(db, try5.childId, "FR6-EQUIV", now, { answers: 5, right: 1, days: 2 });
    const five = await page(try5.childId);
    expect(seen(five)).toContain(group.unknown);
    expect(five).not.toContain('data-testid="work-on-next"');
    // The report really had something to suggest, or this would prove nothing.
    const kid = await db.learnerProfile.findUniqueOrThrow({ where: { id: try5.childId } });
    const topicId = (await skillRow(db, "FR6-EQUIV")).topicId;
    const d = await topicDiagnosis(db, kid, topicId, { allowDraftContent: true });
    expect(d!.workOnNext).not.toBeNull();
    // Never a wrong answer count: that would read as a verdict after one day.
    expect(answer).not.toMatch(/0 (of|van) 6|wrong|verkeerd/);
  }, 240_000);
});

it("says that the practice starts at an earlier skill only while a step there is still to come", async () => {
  const day = (n: number) => new Date(now.getTime() - n * 86_400_000);
  const pages = async (childId: string) => {
    const said: boolean[] = [];
    for (const language of ["en", "af"])
      for (const calm of [true, false]) {
        state.language = language;
        switchTo(calm);
        const html = text(await page(childId));
        said.push(/The practice starts there|Die oefening begin daar/.test(html));
      }
    return said;
  };
  const f = await family();
  const skill = await skillRow(db, "FR6-EQUIV");
  const { earlier } = await db.diagnosticSkill.findUniqueOrThrow({
    where: { id: skill.id },
    select: { earlier: { select: { earlierSkill: { select: { code: true } } } } },
  });
  for (const code of ["FR6-EQUIV", ...earlier.map((e) => e.earlierSkill.code)])
    await checkupAnswers(db, f.childId, code, day(20), { answers: 12, right: 0, days: 5 });
  const gap = async () => {
    const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
    const d = await topicDiagnosis(db, child, skill.topicId, { allowDraftContent: true });
    return d!.skills.find((s) => s.id === skill.id)!;
  };
  expect((await gap()).earlier!.verdict).toBe("starts_earlier");
  expect(await pages(f.childId)).toEqual([true, true, true, true]);
  // Learnt for now: no plan, so nothing starts anywhere, and the same gap still stands.
  for (const [i, kind] of (["lesson", "guided", "independent", "retest"] as const).entries())
    await db.practiceSession.create({
      data: {
        ...{ learnerProfileId: f.childId, topicId: skill.topicId, skillId: skill.id, kind },
        ...{ startedAt: day(9 - i), completedAt: day(9 - i) },
        ...{ questionCount: 5, correctCount: 5 },
      },
    });
  const after = await gap();
  expect([after.earlier!.verdict, after.loop.phase]).toEqual(["starts_earlier", "learnt"]);
  expect(await pages(f.childId)).toEqual([false, false, false, false]);
}, 240_000);

it("another family's child is not found; with the switch off the page is as released", async () => {
  state.language = "en";
  const f = await family();
  await checkupAnswers(db, f.childId, "FR6-EQUIV", now, { answers: 6, right: 0, days: 1 });
  const mine = state.parentId;
  await family();
  await expect(page(f.childId)).rejects.toThrow("NOT_FOUND");
  state.parentId = mine;
  switchTo(false);
  expect(text(await page(f.childId))).toContain("Overall: Not enough evidence yet");
}, 240_000);

it("a child who did nothing yet has no activity line", async () => {
  const f = await family();
  const opts = { language: "en" as const, allowDraftContent: true, teachingEngine: false, now };
  expect((await parentProgress(db, f.parentId, f.childId, opts)).activity).toBeNull();
}, 60_000);
