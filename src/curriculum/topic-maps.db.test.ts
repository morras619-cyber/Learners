import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { seedCurriculum, TOPIC_MAPS } from "@/db/seed";
import { MAPS as FOUNDATION } from "../../scripts/curriculum/build-g1-g3-topic-maps";
import { MAPS as LATER } from "../../scripts/curriculum/build-g5-g7-topic-maps";
import { MAPS as SCIENCE } from "../../scripts/curriculum/build-ns-topic-maps";
import { subjectsForGrade, topicForLearner, topicsForSubject } from "./browse";
import { importTopicMap } from "./import";
import { readTopicMap } from "./topic-map";

const db = testDb();
/** Every topic map built from a checked transcription (Grade 4 Mathematics has its own tests). */
const MAPS = [...FOUNDATION, ...LATER, ...SCIENCE];

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
afterAll(() => db.$disconnect());

describe.each(MAPS)("$output", ({ output, map }) => {
  const grade = map.SOURCE.grade;
  const subject = map.SOURCE.subjectCode ?? "MATH";
  const ofThisMap = { grade: { number: grade }, subject: { code: subject } };
  // Mathematics codes look like "G5-T1-01"; other subjects add their code: "NST-G5-T1-01".
  const codePrefix = subject === "MATH" ? `G${grade}-` : `${subject}-G${grade}-`;

  it("is loaded by the seed", () => {
    expect(TOPIC_MAPS).toContain(output);
  });

  it("the spreadsheet says exactly what the checked transcription says (no stale build)", async () => {
    const file = await readTopicMap(output);
    expect(file.source.grade).toBe(grade);
    expect(file.source.subject_code).toBe(subject);
    expect(map.TOPICS.every((t) => t.code.startsWith(codePrefix))).toBe(true);
    expect(file.topics.map((t) => [t.code, t.title, t.weeks, t.hours, t.kind])).toEqual(
      map.TOPICS.map((t) => [t.code, t.title, t.weeks, t.hours, t.kind]),
    );
    expect(file.objectives.map((o) => [o.concept, o.text, o.page])).toEqual(
      map.TOPICS.flatMap((t) => t.objectives.map((o) => [o.concept, o.text, o.atpPage])),
    );
    expect(file.priorKnowledge.map((p) => [p.topicCode, p.text, p.page])).toEqual(
      map.TOPICS.flatMap((t) => t.priorKnowledge.map((p) => [t.code, p.text, p.atpPage])),
    );
    expect(file.flags).toHaveLength(map.FLAGS.length);
  });

  it("every topic and objective is a draft that cites this grade's ATP and its page", async () => {
    const topics = await db.topic.findMany({
      where: ofThisMap,
      include: { sourceDocument: true, objectives: true },
    });
    expect(topics).toHaveLength(map.TOPICS.length);
    for (const t of topics) {
      expect(t.status).toBe("draft");
      expect(t.sourceDocument.title).toBe(map.SOURCE.documentName);
      expect(t.sourceDocument.versionLabel).toBe(map.SOURCE.documentVersion);
      expect(t.sourceDocument.fileRef).toBe(map.SOURCE.documentFile);
      for (const o of t.objectives) {
        expect(o.status).toBe("draft");
        expect(o.sourcePage).toBeGreaterThan(0);
      }
    }
    const objectives = topics.reduce((n, t) => n + t.objectives.length, 0);
    expect(objectives).toBe(map.TOPICS.reduce((n, t) => n + t.objectives.length, 0));
  });

  it("importing again changes nothing", async () => {
    const summary = await importTopicMap(db, await readTopicMap(output));
    expect(summary.created).toEqual({
      topics: 0,
      objectives: 0,
      priorKnowledge: 0,
      prerequisites: 0,
      flags: 0,
    });
  });

  it(`a Grade ${grade} child sees this grade's ${map.SOURCE.subject} topics only (draft, so with the banner)`, async () => {
    const opts = { gradeNumber: grade, allowDraftContent: true };
    expect((await subjectsForGrade(db, opts)).subjects.map((s) => s.code)).toContain(subject);
    const list = await topicsForSubject(db, subject, opts);
    const ids = list!.terms.flatMap((t) => t.topics.map((x) => x.id));
    const shown = await db.topic.findMany({ where: { id: { in: ids } }, select: { code: true } });
    expect(shown.length).toBe(map.TOPICS.filter((t) => t.kind === "topic").length);
    expect(shown.every((t) => t.code.startsWith(codePrefix))).toBe(true);
    expect(list!.showsDraft).toBe(true);

    // A topic from this grade is not visible to a child in another grade.
    const first = await db.topic.findFirstOrThrow({ where: { ...ofThisMap, kind: "topic" } });
    const other = grade === 5 ? 6 : 5;
    expect(
      await topicForLearner(db, first.id, { gradeNumber: other, allowDraftContent: true }),
    ).toBeNull();
  });

  it("with drafts switched off (production) a child sees nothing from it yet", async () => {
    const opts = { gradeNumber: grade, allowDraftContent: false };
    expect((await subjectsForGrade(db, opts)).subjects).toEqual([]);
  });
});

describe("older plans are clearly labelled", () => {
  it("Grades 1, 2, 3, 6 and 7 cite the 2023/24 ATP, and their flags say so", async () => {
    for (const grade of [1, 2, 3, 6, 7]) {
      const t = await db.topic.findFirstOrThrow({
        where: { grade: { number: grade }, subject: { code: "MATH" } },
        include: { sourceDocument: true },
      });
      expect(t.sourceDocument.versionLabel).toBe("2023/24 ATP");
      expect(t.sourceDocument.year).toBe(2023);
    }
    const flags = await db.curriculumFlag.findMany({ where: { area: "Older edition in use" } });
    expect(flags).toHaveLength(5);
  });

  it("Grade 1-3 weekly notes stay in the spreadsheet only (no prior-knowledge rows imported)", async () => {
    for (const { map } of FOUNDATION) {
      expect(map.WEEKLY_NOTES!.length).toBeGreaterThan(0);
      expect(map.TOPICS.every((t) => t.priorKnowledge.length === 0)).toBe(true);
    }
    const prior = await db.priorKnowledge.count({
      where: { topic: { grade: { number: { in: [1, 2, 3] } } } },
    });
    expect(prior).toBe(0);
  });

  it("Grade 5 cites its own 2026 ATP", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "G5-T1-01" },
      include: { sourceDocument: true },
    });
    expect(t.sourceDocument.title).toBe("2026 Annual Teaching Plans: English Mathematics: Grade 5");
  });
});

describe("Natural Sciences and Technology (Grades 4-6) and Natural Sciences (Grade 7)", () => {
  it("are separate subjects with their own names, from the 2026 ATP", async () => {
    const subjects = await db.subject.findMany({ where: { code: { in: ["NST", "NS"] } } });
    expect(subjects.map((s) => [s.code, s.name]).sort()).toEqual([
      ["NS", "Natural Sciences"],
      ["NST", "Natural Sciences and Technology"],
    ]);
    const docs = await db.topic.findMany({
      where: { subject: { code: { in: ["NST", "NS"] } } },
      select: { sourceDocument: { select: { versionLabel: true } } },
      distinct: ["sourceDocumentId"],
    });
    expect(docs.map((d) => d.sourceDocument.versionLabel)).toEqual(Array(4).fill("2026 ATP"));
  });

  it("a Grade 4 child sees both Mathematics and Natural Sciences and Technology; Grade 7 sees Natural Sciences", async () => {
    const g4 = await subjectsForGrade(db, { gradeNumber: 4, allowDraftContent: true });
    expect(g4.subjects.map((s) => s.code).sort()).toEqual(["MATH", "NST"]);
    const g7 = await subjectsForGrade(db, { gradeNumber: 7, allowDraftContent: true });
    expect(g7.subjects.map((s) => s.code).sort()).toEqual(["MATH", "NS"]);
    const g2 = await subjectsForGrade(db, { gradeNumber: 2, allowDraftContent: true });
    expect(g2.subjects.map((s) => s.code)).toEqual(["MATH"]);
  });

  it("each strand is one term, and only real topics are listed for children", async () => {
    const list = await topicsForSubject(db, "NST", { gradeNumber: 4, allowDraftContent: true });
    expect(list!.terms.map((t) => [t.number, t.topics.length])).toEqual([
      [1, 5],
      [2, 4],
      [3, 4],
      [4, 5],
    ]);
    expect(list!.terms[0].topics[0].title).toBe("Living and non-living things");
  });
});
