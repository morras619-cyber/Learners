/**
 * The held Life Skills questions (founder, 22 December 2026; audit CA3j-02, CA3j-06).
 * Their keys were wrong or unsafe, so each correction has a new id (`v2`) and the old id is
 * superseded:
 *  - the corrected keys are what the files say and are marked right; the old keys are gone;
 *  - a fresh database gets only the corrections, as drafts;
 *  - a database that still holds the originals retires them (rows kept) and adds the corrections;
 *  - the corrections stay held under the same hold-list entries until an independent re-check,
 *    so the founder approval batch never approves them.
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { holdList, planFounderApproval } from "@/curriculum/approval";
import { markAnswer, markKey, type QuestionDef, type QuestionFile } from "./formats";
import { importQuestionFile, readQuestionFile } from "./import";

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

  it("the hold list keeps all four, marked fixed and awaiting re-check, with their new ids", () => {
    for (const id of OLD) {
      const h = holdList().holds.find((x) => x.kind === "question" && x.key === id);
      expect(h?.status, id).toBe("fixed-awaiting-recheck");
      expect(h?.replacedBy).toBe(`${id}v2`);
      expect(h?.change).toBeTruthy();
    }
  });
});

describe("importing the corrections", () => {
  beforeAll(async () => {
    await resetDb(db);
    await seedCurriculum(db);
  }, 600_000);
  afterAll(() => db.$disconnect());

  it("a fresh database gets only the corrections, as drafts, and they stay held", async () => {
    expect(await rows(OLD)).toEqual([]);
    expect((await rows(NEW)).map((r) => r.status)).toEqual(Array(7).fill("draft"));
    const plan = await planFounderApproval(db);
    expect(plan.unmatched).toEqual([]);
    const newIds = (await rows(NEW)).map((r) => r.id);
    expect(plan.toApprove.filter((i) => newIds.includes(i.id))).toEqual([]);
  });

  it("a database holding the originals retires them and adds the corrections", async () => {
    await db.question.deleteMany({ where: { authoredKey: { in: NEW } } });
    const before = (path: string): QuestionFile => {
      const file = readQuestionFile(path);
      return {
        ...file,
        questions: file.questions.map((q) => ORIGINALS.find((o) => `${o.id}v2` === q.id) ?? q),
        superseded: file.superseded.filter((s) => !OLD.includes(s.id)),
      };
    };
    const g1 = "data/questions/ls/grade1.json";
    const g2 = "data/questions/ls/grade2.json";
    const g3 = "data/questions/ls/grade3.json";
    await importQuestionFile(db, before(g1));
    await importQuestionFile(db, before(g2));
    await importQuestionFile(db, before(g3));
    expect((await rows(OLD)).map((r) => r.status)).toEqual(Array(7).fill("draft"));

    expect(await importQuestionFile(db, readQuestionFile(g1))).toEqual({
      created: 3,
      reworded: 0,
      retired: 3,
    });
    expect(await importQuestionFile(db, readQuestionFile(g2))).toEqual({
      created: 3,
      reworded: 0,
      retired: 3,
    });
    expect(await importQuestionFile(db, readQuestionFile(g3))).toEqual({
      created: 1,
      reworded: 0,
      retired: 1,
    });
    expect((await rows(OLD)).map((r) => r.status)).toEqual(Array(7).fill("retired"));
    expect((await rows(NEW)).map((r) => r.status)).toEqual(Array(7).fill("draft"));

    // Old (retired) and new rows are both under the same hold; neither is approved.
    const plan = await planFounderApproval(db);
    expect(plan.unmatched).toEqual([]);
    for (const r of await rows([...OLD, ...NEW])) {
      const item = plan.items.find((i) => i.id === r.id)!;
      expect(item.hold?.key, r.authoredKey!).toBe(r.authoredKey!.replace(/v2$/, ""));
    }
  });
});
