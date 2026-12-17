/**
 * Question preflight (founder, 12 December 2026): it must find every conflict the importer
 * would refuse, count draft wording updates the importer would allow, and never write.
 */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import type { QuestionFile } from "./formats";
import {
  coarseLine,
  describeProblems,
  loginIdentity,
  migrationHistory,
  preflightQuestions,
} from "./preflight";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
const FILE = "data/questions/nst/grade6.json";
const dir = mkdtempSync(join(tmpdir(), "preflight-"));

/** A copy of the Grade 6 NST file with one change made by `edit`. */
function variant(name: string, edit: (f: QuestionFile) => void) {
  const f = JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile;
  edit(f);
  const path = join(dir, `${name}.json`);
  writeFileSync(path, JSON.stringify(f));
  return path;
}
const fingerprint = async () => {
  const [r] = await db.$queryRawUnsafe<{ h: string; n: bigint }[]>(
    `SELECT md5(string_agg(id::text || status || content::text, '' ORDER BY id)) AS h, count(*) AS n
       FROM curriculum.questions`,
  );
  return `${r.h}:${r.n}`;
};
const tapOnly = (path: string) => ({ tap: [path], written: [] });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
afterAll(() => db.$disconnect());

describe("question preflight", () => {
  it("finds nothing to do after a full import", async () => {
    const r = await preflightQuestions(db);
    expect(r.problems).toEqual([]);
    expect(r.created).toBe(0);
    expect(r.wordingUpdates).toBe(0);
    expect(r.checked).toBeGreaterThan(20_000);
  });

  it("reports a changed misconception label as a marking conflict, and writes nothing", async () => {
    const path = variant("label", (f) => {
      // Same answer and options; only the misconception label on option b changes (to another
      // label the file defines), exactly the kind of change commit a3bfe7d made.
      const q = f.questions.find((x) => x.id === "NST-G6-T2-03-02-Q2v2")!;
      const other = Object.keys(f.mixUps!).find((c) => c !== q.mixUps!.b)!;
      q.mixUps = { b: other };
    });
    const before = await fingerprint();
    const r = await preflightQuestions(db, tapOnly(path));
    expect(r.problems).toHaveLength(1);
    expect(r.problems[0].kind).toBe("marking changed");
    expect(r.problems[0].changed).toEqual(expect.arrayContaining(["mixUps"]));
    expect(r.problems[0].answers).toEqual({ attempts: 0, helpTries: 0, testAnswers: 0 });
    expect(describeProblems(r.problems)[0]).toContain("NST-G6-T2-03-02-Q2v2");
    expect(await fingerprint()).toBe(before);
  });

  it("reports a changed answer and a changed objective", async () => {
    const path = variant("answer", (f) => {
      const single = f.questions.find((x) => x.format === "choose_one" && !x.mixUps)!;
      single.answer = single.answer === "a" ? "b" : "a";
      const other = f.questions.find(
        (x) => x.id !== single.id && x.objective !== single.objective,
      )!;
      other.objective = single.objective;
    });
    const r = await preflightQuestions(db, tapOnly(path));
    expect(r.problems.map((p) => p.kind).sort()).toEqual(["marking changed", "objective changed"]);
  });

  it("allows a wording change on a draft question, as the importer does", async () => {
    const path = variant("wording", (f) => {
      f.questions[0].en!.prompt = `${f.questions[0].en!.prompt} (reworded)`;
    });
    const r = await preflightQuestions(db, tapOnly(path));
    expect(r.problems).toEqual([]);
    expect(r.wordingUpdates).toBe(1);
  });

  it("refuses a wording change on a reviewed question", async () => {
    const id = (JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile).questions[1].id;
    await fixtures.question.update({ where: { authoredKey: id }, data: { status: "in_review" } });
    try {
      const path = variant("reviewed", (f) => {
        f.questions[1].en!.prompt = `${f.questions[1].en!.prompt}!`;
      });
      const r = await preflightQuestions(db, tapOnly(path));
      expect(r.problems.map((p) => p.kind)).toEqual(["wording changed on a reviewed question"]);
    } finally {
      await fixtures.question.update({ where: { authoredKey: id }, data: { status: "draft" } });
    }
  });

  it("knows the app's own login can write, so the hosted preflight refuses it", async () => {
    const who = await loginIdentity(db);
    expect(who.user).toBeTruthy();
    expect(who.canWrite.length).toBeGreaterThan(0);
    // The migration list is read by the preflight script (its read-only login has that grant),
    // never by the website, so the website role need not see it: read it as the owner here.
    expect((await migrationHistory(fixtures)).applied).toBeGreaterThan(30);
  });

  it("checks classroom-only objectives, subject and grade like the importer", async () => {
    const path = variant("objectives", (f) => {
      f.classroomOnly = [{ objective: "NST-G6-T9-99-99", why: "test" }];
      const q = f.questions.find((x) => !x.mixUps)!;
      q.id = `${q.id}-wronggrade`;
      q.objective = "NST-G5-T1-01-01"; // a real objective, but Grade 5
    });
    const r = await preflightQuestions(db, tapOnly(path));
    const kinds = r.problems.map((p) => p.kind);
    expect(kinds).toContain("unknown objective");
    expect(kinds).toContain("not a NST Grade 6 objective");
  });

  it("does not report an objective that the topic maps will add first", async () => {
    const path = variant("pending", (f) => {
      f.classroomOnly = [{ objective: "NST-G6-T9-99-99", why: "test" }];
    });
    const r = await preflightQuestions(db, {
      ...tapOnly(path),
      pendingObjectives: [
        { version: f6Version(), code: "NST-G6-T9-99-99", subject: "NST", grade: 6 },
      ],
    });
    expect(r.problems).toEqual([]);
  });

  it("refuses an id used in two files, and a replaced id still present in another file", async () => {
    const original = JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile;
    const q = original.questions[0];
    const twice = variant("twice", (f) => {
      f.questions = [q];
      f.superseded = [];
    });
    const dup = await preflightQuestions(db, { tap: [FILE, twice], written: [] });
    expect(dup.problems.map((p) => p.kind)).toEqual([`the same id is also in ${FILE}`]);

    const replaced = variant("replaced-here", (f) => {
      f.questions = [{ ...q, id: `${q.id}v9` }];
      f.superseded = [{ id: q.id, by: `${q.id}v9`, why: "test" }];
    });
    const still = await preflightQuestions(db, { tap: [FILE, replaced], written: [] });
    expect(still.problems.map((p) => p.kind)).toContain(
      "listed as superseded but still a question",
    );
  });

  it("refuses a file whose curriculum version is not loaded, even with no questions", async () => {
    const path = variant("noversion", (f) => {
      f.curriculumVersion = "1999 ATP";
      f.questions = [];
      f.classroomOnly = [];
      f.superseded = [];
      f.mixUps = {};
    });
    const r = await preflightQuestions(db, tapOnly(path));
    expect(r.problems.map((p) => p.kind)).toEqual(["curriculum version not loaded"]);
  });

  it("reports changed marks on a written question", async () => {
    const WFILE = "data/questions/nst/grade6-written.json";
    type W = { id: string; format: string; marks: number; en: { points: string[] } };
    const w = JSON.parse(readFileSync(WFILE, "utf8")) as {
      questions: (W & { af: { points: string[] } })[];
    };
    // A two-mark question becomes three marks, with a third marking point in each language.
    const q = w.questions.find((x) => x.format === "written" && x.marks === 2)!;
    q.marks = 3;
    q.en.points.push("A third point");
    q.af.points.push("'n Derde punt");
    const path = join(dir, "grade6-written.json");
    writeFileSync(path, JSON.stringify(w));
    const r = await preflightQuestions(db, { tap: [], written: [path] });
    expect(r.problems).toHaveLength(1);
    expect(r.problems[0].kind).toBe("written marking changed");
    expect(r.problems[0].id).toBe(q.id);
  });

  // (A replacement from another objective is already refused when the file is read.)
  it("refuses to retire a reviewed question", async () => {
    const original = JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile;
    const target = original.questions.find((q) => !q.id.endsWith("v2"))!;
    const path = variant("retire", (f) => {
      f.questions = f.questions.map((q) => (q.id === target.id ? { ...q, id: `${q.id}v9` } : q));
      f.superseded = [...f.superseded, { id: target.id, by: `${target.id}v9`, why: "test" }];
    });
    await fixtures.question.update({
      where: { authoredKey: target.id },
      data: { status: "in_review" },
    });
    try {
      const r = await preflightQuestions(db, tapOnly(path));
      const kinds = r.problems.map((p) => `${p.id}: ${p.kind}`);
      expect(kinds).toEqual([`${target.id}: superseded: reviewed question`]);
    } finally {
      await fixtures.question.update({
        where: { authoredKey: target.id },
        data: { status: "draft" },
      });
    }
  });

  it("coarse lines never show how many answers a question has", () => {
    expect(coarseLine("X: draft; answers on the old question: 3 practice, 0 help, 0 test")).toBe(
      "X: draft; has answers: yes",
    );
    expect(coarseLine("X: draft; answers on the old question: 0 practice, 0 help, 0 test")).toBe(
      "X: draft; has answers: no",
    );
    const line = describeProblems([
      {
        id: "X",
        file: "f.json",
        kind: "marking changed",
        status: "draft",
        changed: ["answer"],
        answers: { attempts: 12, helpTries: 3, testAnswers: 7 },
        advice: "",
      },
    ])[0];
    expect(line).toMatch(/12/);
    expect(coarseLine(line)).not.toMatch(/\b(12|3|7)\b/);
    expect(coarseLine(line)).toContain("has answers: yes");
  });
});

function f6Version() {
  return (JSON.parse(readFileSync(FILE, "utf8")) as { curriculumVersion: string })
    .curriculumVersion;
}
