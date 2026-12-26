/**
 * The seven corrected Life Skills questions (founder, 22 December 2026; audit CA3j-02, CA3j-06).
 * Their keys were wrong or unsafe, so each correction has a new id (`v2`) and the old id is
 * superseded:
 *  - the corrected keys are what the files say and are marked right; the old keys are gone;
 *  - a fresh database gets only the corrections, as drafts;
 *  - a database that still holds the originals retires them (rows kept) and adds the corrections;
 *  - after the independent re-check passed all seven, the founder released them (22 December
 *    2026): they are off the hold list, so the founder approval batch approves them (basis
 *    "founder", never "teacher"), while every original stays retired and is never offered to a
 *    child, with drafts on or off, and cannot come back through a later import.
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum, seedDemoAdmin } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  applyFounderApproval,
  approvalBases,
  FOUNDER_PHRASE,
  holdList,
  planFounderApproval,
} from "@/curriculum/approval";
import { getConfig } from "@/lib/config";
import { questionsForTopics } from "@/practice/session";
import { markAnswer, markKey, type QuestionDef, type QuestionFile } from "./formats";
import { importQuestionFile, parseQuestionFile, readQuestionFile } from "./import";
import { readLock } from "./marking-lock";

const db = testDb();
const ORIGINALS = (
  JSON.parse(readFileSync("src/questions/fixtures/ls-held-originals.json", "utf8")) as {
    questions: QuestionDef[];
  }
).questions;
const FILES: Record<string, string> = {
  "LS-G1-T4-03-04-Q3": "data/questions/ls/grade1.json",
  "LS-G1-T2-04-04-Q3": "data/questions/ls/grade1.json",
  "LS-G1-T2-04-04-Q5": "data/questions/ls/grade1.json",
  "LS-G2-T1-04-02-Q1": "data/questions/ls/grade2.json",
  "LS-G2-T1-04-02-Q2": "data/questions/ls/grade2.json",
  "LS-G2-T1-04-02-Q7": "data/questions/ls/grade2.json",
  "LS-G3-T3-01-05-Q3": "data/questions/ls/grade3.json",
};
const OLD = Object.keys(FILES);
const NEW = OLD.map((id) => `${id}v2`);

const question = (id: string) => {
  const file = readQuestionFile(FILES[id.replace(/v2$/, "")]);
  return { file, q: file.questions.find((q) => q.id === id) };
};
const rows = (keys: string[]) =>
  db.question.findMany({
    where: { authoredKey: { in: keys } },
    select: { id: true, authoredKey: true, status: true },
    orderBy: { authoredKey: "asc" },
  });

describe("corrected keys (no database)", () => {
  it("the dirty-water question keys 'do not drink it, and tell a grown-up'", () => {
    const { q } = question("LS-G1-T4-03-04-Q3v2");
    expect(q!.en.options!.a).toBe("do not drink it, and tell a grown-up");
    expect(q!.af.options!.a).toBe("drink dit nie, en sê vir 'n grootmens");
    expect(markAnswer(markKey(q!), "a").status).toBe("right");
    expect(markAnswer(markKey(q!), "b").status).toBe("wrong");
    expect(JSON.stringify(q).toLowerCase()).not.toMatch(/boil|kook/);
  });

  it("the making-water-safe question keys 'A grown-up boils it'", () => {
    const { q } = question("LS-G1-T2-04-04-Q3v2");
    expect(q!.en.options!.a).toBe("A grown-up boils it");
    expect(q!.af.options!.a).toBe("'n Grootmens kook dit");
    expect(markAnswer(markKey(q!), "a").status).toBe("right");
    expect(markAnswer(markKey(q!), "c").status).toBe("wrong");
  });

  it("the safe-water steps have a grown-up boil the water", () => {
    const { q } = question("LS-G1-T2-04-04-Q5v2");
    expect(q!.en.options).toEqual({
      b: "A grown-up boils the water",
      c: "It cools down",
      a: "We drink it",
    });
    expect(q!.af.options!.b).toBe("'n Grootmens kook die water");
    expect(markAnswer(markKey(q!), "b,c,a").status).toBe("right");
    expect(markAnswer(markKey(q!), "c,b,a").status).toBe("wrong");
  });

  it("the Grade 2 water-purifying items have a grown-up do the boiling", () => {
    const one = question("LS-G2-T1-04-02-Q1v2").q!;
    expect(one.en.options!.a).toBe("A grown-up boils it");
    expect(markAnswer(markKey(one), "a,b").status).toBe("right");
    expect(markAnswer(markKey(one), "a,c").status).toBe("wrong");
    const two = question("LS-G2-T1-04-02-Q2v2").q!;
    expect(two.en.prompt).toBe("Order the steps for safe water.");
    expect(two.en.options!.b).toBe("A grown-up boils it");
    expect(two.af.options!.b).toBe("'n Grootmens kook dit");
    expect(markAnswer(markKey(two), "a,b,c,d").status).toBe("right");
    const seven = question("LS-G2-T1-04-02-Q7v2").q!;
    expect(seven.en.options!.c).toBe("A grown-up boils the water");
    expect(seven.af.options!.c).toBe("'n Grootmens kook die water");
    expect(markAnswer(markKey(seven), "a,b,c").status).toBe("right");
    for (const q of [one, two, seven])
      for (const lang of ["en", "af"] as const)
        for (const o of Object.values(q[lang].options!))
          if (/boil|kook/i.test(o)) expect(o, q.id).toMatch(/grown-up|grootmens/i);
  });

  it("the warning-sign statement is about the red-bordered triangle and is true", () => {
    const { q } = question("LS-G3-T3-01-05-Q3v2");
    expect(q!.en.prompt).toBe("Road warning signs are often triangles.");
    expect(q!.af.prompt).toBe("Padwaarskuwingstekens is dikwels driehoeke.");
    expect(q!.en.why).toMatch(/red border/);
    expect(JSON.stringify(q).toLowerCase()).not.toMatch(/yellow|geel/);
    expect(markAnswer(markKey(q!), "true").status).toBe("right");
    expect(markAnswer(markKey(q!), "false").status).toBe("wrong");
  });

  it("each old id is gone and listed as superseded by its correction, same objective", () => {
    for (const id of OLD) {
      const { file, q } = question(id);
      expect(q).toBeUndefined();
      expect(file.superseded.find((s) => s.id === id)?.by).toBe(`${id}v2`);
      expect(question(`${id}v2`).q!.objective).toBe(ORIGINALS.find((o) => o.id === id)!.objective);
    }
  });

  it("the released corrections are off the hold list (founder, 22 December 2026)", () => {
    const keys = holdList()
      .holds.map((h) => [h.key, h.replacedBy])
      .flat();
    for (const id of [...OLD, ...NEW]) expect(keys, id).not.toContain(id);
    expect(holdList().note).toMatch(/seven corrected Life Skills questions/);
  });
});

const G = {
  g1: "data/questions/ls/grade1.json",
  g2: "data/questions/ls/grade2.json",
  g3: "data/questions/ls/grade3.json",
};
/** The file as it was before the fix: the originals under their old ids, nothing superseded. */
const before = (path: string): QuestionFile => {
  const file = readQuestionFile(path);
  return {
    ...file,
    questions: file.questions.map((q) => ORIGINALS.find((o) => `${o.id}v2` === q.id) ?? q),
    superseded: file.superseded.filter((s) => !OLD.includes(s.id)),
  };
};
const LEARNER = { id: "00000000-0000-4000-8000-000000000000" };
/** Authored ids offered for practice to a learner of each grade, on the items' topics. */
async function offered(allowDraft: boolean) {
  const qs = await db.question.findMany({
    where: { authoredKey: { in: [...OLD, ...NEW] } },
    select: { objective: { select: { topicId: true, topic: { select: { grade: true } } } } },
  });
  const out: string[] = [];
  for (const grade of [1, 2, 3]) {
    const topics = [
      ...new Set(
        qs.filter((q) => q.objective.topic.grade.number === grade).map((q) => q.objective.topicId),
      ),
    ];
    const shown = await questionsForTopics(
      db,
      { ...LEARNER, gradeNumber: grade },
      topics,
      allowDraft,
    );
    out.push(...shown.map((q) => q.authoredKey ?? ""));
  }
  return out;
}

describe("releasing the corrections", () => {
  let adminId = "";
  beforeAll(async () => {
    await resetDb(db);
    await seedCurriculum(db);
    adminId = (await seedDemoAdmin(db, { isProduction: false, authSecret: getConfig().authSecret }))
      .id;
  }, 600_000);
  afterAll(() => db.$disconnect());

  it("a fresh database gets only the corrections, as drafts, and the founder run will approve them", async () => {
    expect(await rows(OLD)).toEqual([]);
    expect((await rows(NEW)).map((r) => r.status)).toEqual(Array(7).fill("draft"));
    const plan = await planFounderApproval(db);
    expect(plan.unmatched).toEqual([]);
    const newIds = (await rows(NEW)).map((r) => r.id);
    expect(plan.toApprove.filter((i) => newIds.includes(i.id)).length).toBe(7);
  });

  it("a database holding the originals retires them and adds the corrections", async () => {
    await db.question.deleteMany({ where: { authoredKey: { in: NEW } } });
    for (const path of Object.values(G)) await importQuestionFile(db, before(path));
    expect((await rows(OLD)).map((r) => r.status)).toEqual(Array(7).fill("draft"));

    expect(await importQuestionFile(db, readQuestionFile(G.g1))).toEqual({
      created: 3,
      reworded: 0,
      retired: 3,
    });
    expect(await importQuestionFile(db, readQuestionFile(G.g2))).toEqual({
      created: 3,
      reworded: 0,
      retired: 3,
    });
    expect(await importQuestionFile(db, readQuestionFile(G.g3))).toEqual({
      created: 1,
      reworded: 0,
      retired: 1,
    });
    expect((await rows(OLD)).map((r) => r.status)).toEqual(Array(7).fill("retired"));
    expect((await rows(NEW)).map((r) => r.status)).toEqual(Array(7).fill("draft"));
  });

  it("the founder run approves the seven corrections (basis founder, not teacher) and leaves the originals retired", async () => {
    await applyFounderApproval(db, adminId, { confirm: FOUNDER_PHRASE });
    const fixed = await rows(NEW);
    expect(fixed.map((r) => r.status)).toEqual(Array(7).fill("approved"));
    for (const r of fixed) expect(await approvalBases(db, "question", r.id)).toEqual(["founder"]);
    const originals = await rows(OLD);
    expect(originals.map((r) => r.status)).toEqual(Array(7).fill("retired"));
    for (const r of originals) expect(await approvalBases(db, "question", r.id)).toEqual([]);
  });

  it("no original is ever offered to a child, with drafts off or on; the corrections are", async () => {
    for (const allowDraft of [false, true]) {
      const shown = await offered(allowDraft);
      for (const id of OLD) expect(shown, `${id} (drafts ${allowDraft})`).not.toContain(id);
      for (const id of NEW) expect(shown, `${id} (drafts ${allowDraft})`).toContain(id);
    }
  });

  it("a superseded original cannot come back through a later import", async () => {
    // The old file (originals, nothing superseded) imported again: the rows stay retired.
    for (const path of Object.values(G)) await importQuestionFile(db, before(path));
    expect((await rows(OLD)).map((r) => r.status)).toEqual(Array(7).fill("retired"));
    expect((await rows(NEW)).map((r) => r.status)).toEqual(Array(7).fill("approved"));
    for (const allowDraft of [false, true]) {
      const shown = await offered(allowDraft);
      for (const id of OLD) expect(shown, id).not.toContain(id);
    }
    // A file that lists an original as superseded and also as a question is refused.
    const g1 = readQuestionFile(G.g1);
    const both: QuestionFile = {
      ...g1,
      questions: [...g1.questions, ORIGINALS.find((o) => o.id === "LS-G1-T4-03-04-Q3")!],
    };
    expect(() => parseQuestionFile(both)).toThrow(/still a question/);
    // And the marking lock keeps each old id as replaced, so it can never be reused.
    const lock = readLock();
    for (const id of OLD) expect(lock.questions[id], id).toBe(`superseded by ${id}v2`);
  });
});
