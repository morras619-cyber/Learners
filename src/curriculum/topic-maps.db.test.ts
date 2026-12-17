import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { seedCurriculum, TOPIC_MAPS } from "@/db/seed";
import { MAPS as FOUNDATION } from "../../scripts/curriculum/build-g1-g3-topic-maps";
import { MAPS as LATER } from "../../scripts/curriculum/build-g5-g7-topic-maps";
import { MAPS as SCIENCE } from "../../scripts/curriculum/build-ns-topic-maps";
import { MAPS as SOCIAL } from "../../scripts/curriculum/build-ss-topic-maps";
import { MAPS as LIFE } from "../../scripts/curriculum/build-ls-topic-maps";
import { MAPS as LANGUAGES } from "../../scripts/curriculum/build-lang-topic-maps";
import { MAPS as FP_LANGUAGES } from "../../scripts/curriculum/build-lang-fp-topic-maps";
import { MAPS as G7_EXTRA } from "../../scripts/curriculum/build-g7-extra-topic-maps";
import { subjectsForGrade, topicForLearner, topicsForSubject } from "./browse";
import { importTopicMap } from "./import";
import { readTopicMap } from "./topic-map";

const db = testDb();
/** Every topic map built from a checked transcription (Grade 4 Mathematics has its own tests). */
const MAPS = [
  ...FOUNDATION,
  ...LATER,
  ...SCIENCE,
  ...SOCIAL,
  ...LIFE,
  ...LANGUAGES,
  ...FP_LANGUAGES,
  ...G7_EXTRA,
];
const G7_EXTRA_CODES = ["CADANCE", "CADRAMA", "CAMUSIC", "CAVISUAL", "EMS", "LO", "TECH"];
const LANGUAGE_CODES = ["AFRFAL", "AFRHL", "ENGFAL", "ENGHL"];

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
});
afterAll(() => db.$disconnect());

describe.each(MAPS)("$output", ({ output, map }) => {
  const grade = map.SOURCE.grade;
  const subject = map.SOURCE.subjectCode ?? "MATH";
  // Grade 1-3 language plans are one file per term, so a map is its own topic codes.
  const codes = map.TOPICS.map((t) => t.code);
  const ofThisMap = { grade: { number: grade }, subject: { code: subject }, code: { in: codes } };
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
    expect(shown.filter((t) => codes.includes(t.code)).length).toBe(
      map.TOPICS.filter((t) => t.kind === "topic").length,
    );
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
    // 5 Mathematics maps (Grades 1, 2, 3, 6, 7) + Social Sciences Grades 4-7 (Geography and
    // History share one plan per grade, and an identical flag is stored once) + Life Skills 4-6
    // + English and Afrikaans, Home Language and First Additional Language, Grades 4-7
    // + the 2021 plans for Grades 1-3 (the term files of one subject share one flag): English
    // HL and FAL, Afrikaans HL and FAL in Grades 1 and 2; English HL, English FAL and Afrikaans
    // FAL in Grade 3
    // + Grade 7 Economic and Management Sciences, Life Orientation, Technology and the four
    // Creative Arts plans
    expect(flags).toHaveLength(5 + 4 + 3 + 16 + 11 + 7);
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

  it("Grade 4 adds Natural Sciences and Technology; Grade 7 has Natural Sciences instead", async () => {
    const g4 = await subjectsForGrade(db, { gradeNumber: 4, allowDraftContent: true });
    expect(g4.subjects.map((s) => s.code).sort()).toEqual(
      [...LANGUAGE_CODES, "LS", "MATH", "NST", "SSG", "SSH"].sort(),
    );
    const g7 = await subjectsForGrade(db, { gradeNumber: 7, allowDraftContent: true });
    expect(g7.subjects.map((s) => s.code).sort()).toEqual(
      [...LANGUAGE_CODES, ...G7_EXTRA_CODES, "MATH", "NS", "SSG", "SSH"].sort(),
    );
    const g2 = await subjectsForGrade(db, { gradeNumber: 2, allowDraftContent: true });
    expect(g2.subjects.map((s) => s.code).sort()).toEqual([...LANGUAGE_CODES, "LS", "MATH"]);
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

describe("Social Sciences (Grades 4-7)", () => {
  it("Geography and History are two subjects, both from the 2023/24 ATP, one CAPS topic per term", async () => {
    const subjects = await db.subject.findMany({ where: { code: { in: ["SSG", "SSH"] } } });
    expect(subjects.map((s) => [s.code, s.name]).sort()).toEqual([
      ["SSG", "Social Sciences (Geography)"],
      ["SSH", "Social Sciences (History)"],
    ]);
    for (const grade of [4, 5, 6, 7]) {
      for (const code of ["SSG", "SSH"]) {
        const list = await topicsForSubject(db, code, {
          gradeNumber: grade,
          allowDraftContent: true,
        });
        expect(list!.terms.map((t) => [t.number, t.topics.length])).toEqual([
          [1, 1],
          [2, 1],
          [3, 1],
          [4, 1],
        ]);
      }
    }
    const docs = await db.topic.findMany({
      where: { subject: { code: { in: ["SSG", "SSH"] } } },
      select: { sourceDocument: { select: { versionLabel: true, fileRef: true } } },
      distinct: ["sourceDocumentId"],
    });
    expect(docs).toHaveLength(8);
    expect(docs.every((d) => d.sourceDocument.versionLabel === "2023/24 ATP")).toBe(true);
  });

  it("week cells keep their weeks and headings; Grade 4 History Term 1 matches the plan", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "SSH-G4-T1-01" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(t.title).toBe("Local history");
    expect(t.note).toBe(
      "Focus: finding out about the past and applying this knowledge to local history",
    );
    expect(t.objectives[1]).toMatchObject({
      concept:
        "Week 2: How we find out about the history of a local area > Finding a variety of kinds of information about the history of a local area",
      text: "Information from pictures",
      sourcePage: 5,
    });
  });
});

describe("Life Skills (Grades 4-6)", () => {
  it("is one subject from the 2023/24 ATP, with both parts of the plan in each term", async () => {
    const subjects = await db.subject.findMany({ where: { code: "LS" } });
    expect(subjects.map((s) => s.name)).toEqual(["Life Skills"]);
    const docs = await db.topic.findMany({
      where: { subject: { code: "LS" }, grade: { number: { in: [4, 5, 6] } } },
      select: { sourceDocument: { select: { versionLabel: true, title: true } } },
      distinct: ["sourceDocumentId"],
    });
    expect(docs.map((d) => d.sourceDocument.title).sort()).toEqual([
      "2023/24 Annual Teaching Plans: Life Skills: Grade 4",
      "2023/24 Annual Teaching Plans: Life Skills: Grade 5",
      "2023/24 Annual Teaching Plans: Life Skills: Grade 6",
    ]);
    expect(docs.every((d) => d.sourceDocument.versionLabel === "2023/24 ATP")).toBe(true);
    const g7 = await subjectsForGrade(db, { gradeNumber: 7, allowDraftContent: true });
    expect(g7.subjects.map((s) => s.code)).not.toContain("LS");
  });

  it("Grade 4 Term 1 lists the plan's topics in order, without assessment rows", async () => {
    const list = await topicsForSubject(db, "LS", { gradeNumber: 4, allowDraftContent: true });
    expect(list!.terms[0].topics.map((t) => t.title)).toEqual([
      "Development of the self",
      "PHYSICAL EDUCATION",
      "Warm up and play; Improvise and create",
      "Warm up and play; Read, interpret and perform; Appreciate and reflect on",
      "Create in 2D, family and friends; Visual literacy",
      "Create in 3D, self and others; Visual literacy",
    ]);
  });

  it("week cells keep their weeks and pages; the hygiene line is not imported", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "LS-G4-T3-01" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(t.title).toBe("Social responsibility");
    expect(t.objectives[3]).toMatchObject({
      concept: "Week 4: Knowledge of major religions in South Africa > Judaism and Christianity",
      text: "Significant places, buildings and worship symbols of different religions",
      sourcePage: 3,
    });
    const hygiene = await db.objective.count({
      where: { topic: { subject: { code: "LS" } }, text: { contains: "Basic hygiene principles" } },
    });
    expect(hygiene).toBe(0);
  });
});

describe("Life Skills Grades 1-3 (from the CAPS, as the founder chose)", () => {
  it("cites the Foundation Phase Life Skills CAPS (2011), one document for the three grades", async () => {
    const docs = await db.topic.findMany({
      where: { subject: { code: "LS" }, grade: { number: { in: [1, 2, 3] } } },
      select: { sourceDocument: { select: { title: true, versionLabel: true, year: true } } },
      distinct: ["sourceDocumentId"],
    });
    expect(docs.map((d) => d.sourceDocument)).toEqual([
      {
        title: "Curriculum and Assessment Policy Statement: Life Skills: Grades R-3",
        versionLabel: "CAPS 2011",
        year: 2011,
      },
    ]);
  });

  it("Grade 1 Term 1 lists the CAPS topics, then Performing Arts, Visual Arts and Physical Education", async () => {
    const list = await topicsForSubject(db, "LS", { gradeNumber: 1, allowDraftContent: true });
    expect(list!.terms[0].topics.map((t) => t.title)).toEqual([
      "Me",
      "At school",
      "Healthy habits",
      "The weather",
      "Performing Arts",
      "Visual Arts",
      "Physical Education",
    ]);
  });

  it("keeps hours, bullets with their sub-points, and the restored capitals", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "LS-G1-T1-03" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(t.title).toBe("Healthy habits");
    expect(t.hours).toBe("4 hours");
    expect(t.objectives[4]).toMatchObject({
      concept: "Healthy habits",
      text: "Keeping clean\n– Hair, teeth and nails\n– Washing regularly",
      sourcePage: 35,
    });
    const pe = await db.topic.findFirstOrThrow({
      where: { code: "LS-G1-T1-07" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(pe.objectives[0]).toMatchObject({
      concept: "Locomotor",
      text: "Dodging and walking in different directions",
    });
  });
});

describe("English and Afrikaans (Grades 4-7)", () => {
  it("Home Language and First Additional Language are four subjects, all from the 2023/24 ATP", async () => {
    const subjects = await db.subject.findMany({ where: { code: { in: LANGUAGE_CODES } } });
    expect(subjects.map((s) => [s.code, s.name]).sort()).toEqual([
      ["AFRFAL", "Afrikaans Eerste Addisionele Taal"],
      ["AFRHL", "Afrikaans Huistaal"],
      ["ENGFAL", "English First Additional Language"],
      ["ENGHL", "English Home Language"],
    ]);
    const docs = await db.topic.findMany({
      where: { subject: { code: { in: LANGUAGE_CODES } }, grade: { number: { gte: 4 } } },
      select: { sourceDocument: { select: { versionLabel: true } } },
      distinct: ["sourceDocumentId"],
    });
    expect(docs.map((d) => d.sourceDocument.versionLabel)).toEqual(Array(16).fill("2023/24 ATP"));
  });

  it("a child sees only their own Home Language and First Additional Language", async () => {
    const codes = async (homeLanguage?: "en" | "af") =>
      (
        await subjectsForGrade(db, { gradeNumber: 6, allowDraftContent: true, homeLanguage })
      ).subjects
        .map((s) => s.code)
        .filter((c) => LANGUAGE_CODES.includes(c))
        .sort();
    expect(await codes("en")).toEqual(["AFRFAL", "ENGHL"]);
    expect(await codes("af")).toEqual(["AFRHL", "ENGFAL"]);
    expect(await codes()).toEqual(LANGUAGE_CODES);
    // A subject the child does not take cannot be opened by typing its address either.
    const opts = { gradeNumber: 6, allowDraftContent: true, homeLanguage: "en" as const };
    expect(await topicsForSubject(db, "ENGFAL", opts)).toBeNull();
    const hidden = await db.topic.findFirstOrThrow({
      where: { code: "AFRHL-G6-T1-01", curriculumVersion: { isActive: true } },
    });
    expect(await topicForLearner(db, hidden.id, opts)).toBeNull();
    expect(await topicsForSubject(db, "ENGHL", opts)).not.toBeNull();
  });

  it("each term lists the four skill columns as printed; assessment rows are not listed", async () => {
    const list = await topicsForSubject(db, "ENGHL", { gradeNumber: 4, allowDraftContent: true });
    expect(list!.terms.map((t) => t.number)).toEqual([1, 2, 3, 4]);
    for (const term of list!.terms) {
      expect(term.topics.map((t) => t.title)).toEqual([
        "LISTENING AND SPEAKING",
        "READING AND VIEWING",
        "WRITING AND PRESENTING",
        "LANGUAGE STRUCTURES AND CONVENTIONS",
      ]);
    }
    const af = await topicsForSubject(db, "AFRHL", { gradeNumber: 5, allowDraftContent: true });
    expect(af!.terms[1].topics.map((t) => t.title)).toEqual([
      "LUISTER EN PRAAT (MONDELING)",
      "LEES EN KYK",
      "SKRYF EN AANBIED",
      "TAALSTRUKTURE EN -KONVENSIES",
    ]);
    const tasks = await db.topic.findMany({
      where: { subject: { code: "ENGHL" }, grade: { number: 4 }, kind: "assessment" },
      orderBy: { code: "asc" },
    });
    expect(tasks[0]).toMatchObject({
      code: "ENGHL-G4-T1-05",
      title: "FORMAL ASSESSMENT TASK 1: ORAL",
      weeks: "3-4",
    });
  });

  it("each two-week cell is one objective, word for word, with its weeks and page", async () => {
    const en = await db.topic.findFirstOrThrow({
      where: { code: "ENGHL-G4-T1-01" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(en.objectives[0]).toMatchObject({
      concept: "Weeks 1-2",
      text: "Listens to information text of a poster advertising an event\n– Identifies specific details\n– Interprets the information given\n– Relates to personal experience",
      sourcePage: 1,
    });
    const af = await db.topic.findFirstOrThrow({
      where: { code: "AFRHL-G5-T2-01" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    const weeks34 = af.objectives.find((o) => o.concept === "Weeks 3-4")!;
    expect(weeks34.sourcePage).toBe(8);
    expect(weeks34.text.split("\n").slice(0, 3)).toEqual([
      "Luister en reageer op ’n weerverslag",
      "Inleidende adtiwiteite",
      "– Maak voorspellings",
    ]);
  });

  it("the Afrikaans plans are Afrikaans wording, not English awaiting a translation", async () => {
    const af = await db.topic.findFirstOrThrow({
      where: { code: "AFRHL-G5-T2-01", curriculumVersion: { isActive: true } },
    });
    for (const language of ["af", "en"] as const) {
      const shown = await topicForLearner(db, af.id, {
        gradeNumber: 5,
        allowDraftContent: true,
        language,
      });
      expect(shown!.objectives.every((o) => !o.english && o.afrikaans)).toBe(true);
    }
    const en = await db.topic.findFirstOrThrow({
      where: { code: "ENGHL-G5-T2-01", curriculumVersion: { isActive: true } },
    });
    const shown = await topicForLearner(db, en.id, {
      gradeNumber: 5,
      allowDraftContent: true,
      language: "af",
    });
    expect(shown!.objectives.every((o) => o.english && !o.afrikaans)).toBe(true);
  });
});

describe("English and Afrikaans (Grades 1-3, 2021 revised plans and CAPS books)", () => {
  const opts = (gradeNumber: number) => ({ gradeNumber, allowDraftContent: true });
  // Plans missing from the DBE website come from the CAPS / KABV book (founder, 11 Dec 2026).
  const CAPS_BOOKS = FP_LANGUAGES.filter(({ output }) => output.includes("_caps_2011"));
  const ATPS = FP_LANGUAGES.filter(({ output }) => output.includes("_2021_atp"));

  it("cite the 2021 revised ATP, one source document per published file, or the CAPS book", async () => {
    expect(ATPS.length + CAPS_BOOKS.length).toBe(FP_LANGUAGES.length);
    expect(CAPS_BOOKS.map(({ output }) => output).sort()).toEqual([
      "data/curriculum/grade1_afrikaans_fal_caps_2011_term4_topic_map.xlsx",
      "data/curriculum/grade2_english_hl_caps_2011_term3_topic_map.xlsx",
      "data/curriculum/grade3_afrikaans_hl_caps_2011_topic_map.xlsx",
    ]);
    const docs = await db.topic.findMany({
      where: { subject: { code: { in: LANGUAGE_CODES } }, grade: { number: { lte: 3 } } },
      select: { sourceDocument: { select: { title: true, versionLabel: true, year: true } } },
      distinct: ["sourceDocumentId"],
    });
    const atp = docs.filter((d) => d.sourceDocument.versionLabel === "2021 revised ATP");
    // The four Grade 3 English FAL terms are one published PDF, so one source document.
    expect(atp).toHaveLength(ATPS.length - 3);
    expect(atp.every((d) => d.sourceDocument.year === 2021)).toBe(true);
    expect(
      atp.filter(
        (d) =>
          d.sourceDocument.title ===
          "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3",
      ),
    ).toHaveLength(1);
    const books = docs.filter((d) => d.sourceDocument.versionLabel !== "2021 revised ATP");
    expect(books.map((d) => d.sourceDocument.versionLabel).sort()).toEqual([
      "CAPS 2011",
      "KABV 2011",
      "KABV 2011",
    ]);
    expect(books.every((d) => d.sourceDocument.year === 2011)).toBe(true);
    expect(docs).toHaveLength(ATPS.length - 3 + 3);
  });

  it("Grade 3 has all four language subjects (the CAPS book where no plan was published)", async () => {
    const g3 = await subjectsForGrade(db, opts(3));
    expect(g3.subjects.map((s) => s.code).sort()).toEqual([
      "AFRFAL",
      "AFRHL",
      "ENGFAL",
      "ENGHL",
      "LS",
      "MATH",
    ]);
  });

  it("missing term files are filled from the CAPS book, and stay flagged with the decision", async () => {
    const terms = async (code: string, grade: number) =>
      (await topicsForSubject(db, code, opts(grade)))!.terms.map((t) => t.number);
    expect(await terms("ENGHL", 1)).toEqual([1, 2, 3, 4]);
    expect(await terms("AFRFAL", 1)).toEqual([1, 2, 3, 4]);
    expect(await terms("ENGHL", 2)).toEqual([1, 2, 3, 4]);
    expect(await terms("AFRHL", 2)).toEqual([1, 2, 3, 4]);
    expect(await terms("ENGFAL", 3)).toEqual([1, 2, 3, 4]);
    expect(await terms("AFRHL", 3)).toEqual([1, 2, 3, 4]);
    const filled = await db.topic.findMany({
      where: {
        OR: [
          { subject: { code: "AFRFAL" }, grade: { number: 1 }, term: { number: 4 } },
          { subject: { code: "ENGHL" }, grade: { number: 2 }, term: { number: 3 } },
        ],
      },
      include: { sourceDocument: true },
    });
    expect(filled.length).toBeGreaterThan(0);
    expect(filled.every((t) => t.sourceDocument.year === 2011)).toBe(true);
    const missing = await db.curriculumFlag.findMany({ where: { area: "Missing plan" } });
    expect(missing.map((f) => f.whereToLook).sort()).toEqual(["Term 3", "Term 4"]);
    expect(missing.every((f) => f.decision?.includes("11 December 2026"))).toBe(true);
  });

  it("each term lists the plan's CAPS topics as printed", async () => {
    const en = await topicsForSubject(db, "ENGHL", opts(1));
    for (const term of en!.terms) {
      expect(term.topics.map((t) => t.title)).toEqual([
        "LISTENING AND SPEAKING",
        "PHONICS",
        "READING",
        "WRITING",
        "HANDWRITING",
      ]);
    }
  });

  it("each cell is one objective, word for word, with its week and page", async () => {
    for (const { map } of ATPS) {
      for (const t of map.TOPICS) {
        expect(t.objectives.length).toBeGreaterThan(0);
        for (const o of t.objectives) {
          expect(o.concept).toMatch(/^Weeks? \d+(-\d+)?( \(.+\))?$/);
          expect(o.text.trim()).not.toBe("");
          expect(o.atpPage).toBeGreaterThan(0);
        }
      }
    }
  });

  it("CAPS books: each printed bullet is one objective under its printed sub-heading and page", async () => {
    for (const { map } of CAPS_BOOKS) {
      expect(map.SOURCE.documentYear).toBe(2011);
      for (const t of map.TOPICS) {
        expect(t.weeks).toBe("Not given in CAPS");
        expect(t.objectives.length).toBeGreaterThan(0);
        for (const o of t.objectives) {
          expect(o.concept.trim()).not.toBe("");
          expect(o.text.trim()).not.toBe("");
          expect(o.text.startsWith("•")).toBe(false);
          expect(o.atpPage).toBeGreaterThan(0);
        }
      }
    }
  });

  it("a Grade 2 child with English Home Language sees English HL and Afrikaans FAL", async () => {
    const codes = async (homeLanguage: "en" | "af") =>
      (await subjectsForGrade(db, { ...opts(2), homeLanguage })).subjects
        .map((s) => s.code)
        .filter((c) => LANGUAGE_CODES.includes(c))
        .sort();
    expect(await codes("en")).toEqual(["AFRFAL", "ENGHL"]);
    expect(await codes("af")).toEqual(["AFRHL", "ENGFAL"]);
  });
});

describe("Grade 7 Economic and Management Sciences, Life Orientation, Technology and Creative Arts", () => {
  const opts = { gradeNumber: 7, allowDraftContent: true };

  it("are seven subjects from the 2023/24 ATP, for Grade 7 only", async () => {
    const subjects = await db.subject.findMany({ where: { code: { in: G7_EXTRA_CODES } } });
    expect(subjects.map((s) => [s.code, s.name]).sort()).toEqual([
      ["CADANCE", "Creative Arts (Dance)"],
      ["CADRAMA", "Creative Arts (Drama)"],
      ["CAMUSIC", "Creative Arts (Music)"],
      ["CAVISUAL", "Creative Arts (Visual Arts)"],
      ["EMS", "Economic and Management Sciences"],
      ["LO", "Life Orientation"],
      ["TECH", "Technology"],
    ]);
    const grades = await db.topic.findMany({
      where: { subject: { code: { in: G7_EXTRA_CODES } } },
      select: {
        grade: { select: { number: true } },
        sourceDocument: { select: { versionLabel: true } },
      },
      distinct: ["sourceDocumentId"],
    });
    expect(grades).toHaveLength(7);
    expect(
      grades.every((g) => g.grade.number === 7 && g.sourceDocument.versionLabel === "2023/24 ATP"),
    ).toBe(true);
    const g6 = await subjectsForGrade(db, { gradeNumber: 6, allowDraftContent: true });
    expect(g6.subjects.some((s) => G7_EXTRA_CODES.includes(s.code))).toBe(false);
  });

  it("a child sees only the two art forms the parent chose (all four until then)", async () => {
    const arts = async (artForms?: string[]) =>
      (await subjectsForGrade(db, { ...opts, homeLanguage: "en", artForms })).subjects
        .map((s) => s.code)
        .filter((c) => c.startsWith("CA"));
    expect(await arts()).toEqual(["CADANCE", "CADRAMA", "CAMUSIC", "CAVISUAL"]);
    expect(await arts([])).toEqual(["CADANCE", "CADRAMA", "CAMUSIC", "CAVISUAL"]);
    expect(await arts(["CADRAMA", "CAVISUAL"])).toEqual(["CADRAMA", "CAVISUAL"]);
    // A topic of an art form not taken cannot be opened either.
    const music = await db.topic.findFirstOrThrow({
      where: { code: "CAMUSIC-G7-T1-01", curriculumVersion: { isActive: true } },
    });
    const chosen = { ...opts, artForms: ["CADRAMA", "CAVISUAL"] };
    expect(await topicForLearner(db, music.id, chosen)).toBeNull();
    expect(await topicForLearner(db, music.id, opts)).not.toBeNull();
  });

  it("each CAPS topic cell is a topic; neighbouring weeks with the same topic are one", async () => {
    const lo = await topicsForSubject(db, "LO", opts);
    expect(lo!.terms[0].topics.map((t) => t.title)).toEqual([
      "Development of the self in society",
      "World of work",
      "Physical Education",
    ]);
    const ems = await db.topic.findFirstOrThrow({
      where: { code: "EMS-G7-T3-02" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    expect(ems).toMatchObject({ title: "ENTREPRENEURSHIP: Starting a business", weeks: "5-10" });
    expect(ems.objectives.map((o) => o.concept)).toEqual([
      "Week 5",
      "Week 6",
      "Week 7",
      "Week 8",
      "Week 9",
      "Week 10",
    ]);
  });

  it("assessment and revision weeks are not listed for children", async () => {
    const hidden = await db.topic.findMany({
      where: { subject: { code: "TECH" }, term: { number: 4 }, kind: { not: "topic" } },
      orderBy: { code: "asc" },
    });
    expect(hidden.map((t) => [t.title, t.kind])).toEqual([
      ["REVISION ON TERM 3 AND 4 WORK", "revision"],
      ["ADMINISTRATION OF END OF YEAR EXAMINATION", "assessment"],
      ["SCHOOL CLOSURE", "assessment"],
    ]);
    const list = await topicsForSubject(db, "TECH", opts);
    const titles = list!.terms.flatMap((t) => t.topics.map((x) => x.title));
    expect(titles).not.toContain("SCHOOL CLOSURE");
  });

  it("objectives are copied word for word, with sub-bullets and their week", async () => {
    const lo = await db.topic.findFirstOrThrow({
      where: { code: "LO-G7-T1-01" },
      include: { objectives: { orderBy: { sortOrder: "asc" } } },
    });
    const weeks79 = lo.objectives.find((o) => o.concept === "Weeks 7-9")!;
    expect(weeks79.text.split("\n").slice(0, 4)).toEqual([
      "– Peer pressure: Effects of peer pressure",
      "– How peer pressure may influence an individual:",
      "◦ Use of substances",
      "◦ Crime",
    ]);
    expect(weeks79.sourcePage).toBe(1);
  });

  it("Visual Arts arrows and banners are notes for reviewers, not objectives", () => {
    const visual = G7_EXTRA.find((m) => m.map.SOURCE.subjectCode === "CAVISUAL")!.map;
    const banners = visual.WEEKLY_NOTES!.filter((n) => n.kind.startsWith("Printed across"));
    expect(banners.map((n) => n.text)).toContain("Two-week process towards 2D Visual Art product");
    const objectives = visual.TOPICS.flatMap((t) => t.objectives.map((o) => o.text));
    expect(objectives.some((o) => o.includes("Two-week process"))).toBe(false);
  });
});
