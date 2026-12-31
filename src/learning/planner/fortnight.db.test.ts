/**
 * Fourteen days with the planner for made-up children, one table of what is offered (independent
 * review of FD-0098). What is hard comes from the real difficulty.ts and help-round.ts on a
 * database, the choice from the real plan.ts; the Brain's own steps, class topics and tests are
 * given here, so that every row is about this order only. A changed row is a changed experience:
 * read it before you change the table. week.db.test.ts plays days with the real Brain.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { startMemory } from "@/practice/activities";
import { startHelpRound, topicRounds } from "@/practice/help-round";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import { hardObjectives, helpFacts } from "./difficulty";
import { plan, WAYS_TRIED, type HelpWay } from "./plan";
import type { BrainAdvice, Candidate } from "./types";

const db = testDb();
const drafts = { allowDraftContent: true };
const DAY = 86_400_000;
const START = new Date("2027-03-01T08:00:00Z").getTime();
const on = (day: number, turn = 0) => new Date(START + (day - 1) * DAY + turn * 3_600_000);
const CODES = { DIV: "G4-T2-02", ADD: "G4-T1-03", MUL: "G4-T1-05" } as const;
type Name = keyof typeof CODES | "ENG" | "OTHER";
const ids = {} as Record<Name, string>;
const nameOf = (id: string) => (Object.keys(ids) as Name[]).find((n) => ids[n] === id)!;

beforeAll(async () => {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  for (const [name, code] of Object.entries(CODES))
    ids[name as Name] = (await db.topic.findFirstOrThrow({ where: { code } })).id;
  const plain = (subject: object) =>
    db.topic.findFirstOrThrow({
      where: {
        grade: { number: 4 },
        kind: "topic",
        code: { notIn: Object.values(CODES) },
        subject,
        objectives: { some: { questions: { some: {} } } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });
  ids.ENG = (await plain({ code: { startsWith: "ENG" } })).id;
  ids.OTHER = (await plain({ code: "MATH" })).id;
}, 600_000);
afterAll(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});

type Sitting = { topic: Name; way: HelpWay | "alone" | null };
type Story = {
  /** Rounds of the child's own choice before day 1: topic, days before, right out of ten. */
  before: [Name, number, number][];
  sittings: number;
  inClass?: Name[];
  /** A memory check the Brain says is due, until it is done. */
  due?: Name;
  /** A recorded test on this topic, on this day. */
  test?: [Name, number];
  away?: [number, number];
  /** The share right alone, given the help rounds of this topic so far (this one included). */
  right: (s: Sitting, helped: HelpWay[]) => number;
  /** This child opens "Show me how" with every question, and is right after it. */
  leans?: boolean;
  /** Every answer goes through submitAnswer, which writes mastery and its flags as in the app. */
  real?: true;
};

const skillOf = async (topicId: string) =>
  (await db.diagnosticSkill.findFirstOrThrow({ where: { topicId } })).id;

let made = 0;
async function play(s: Story) {
  const parent = await db.user.create({
    data: { email: `fortnight-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const { id } = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 4,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const child = await getChild(db, parent.id, id);
  let seed = 1;
  const helpedOn = new Map<Name, HelpWay[]>();

  /** Answers a whole round, as submitAnswer stores first answers. `opened`: the lesson was. */
  async function finish(
    sessionId: string,
    share: number | null,
    at: Date,
    opened: boolean,
    all = false,
  ) {
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const p = row.plan as unknown as { items: { objectiveId: string; questionId: string }[] };
    const helped = p.items.map((_, i) => all || (opened && i === 0));
    const alone = helped.filter((h) => !h).length;
    if (s.real && share !== null) {
      await db.practiceSession.update({
        where: { id: sessionId },
        data: { plan: { ...p, exampleBefore: helped.flatMap((h, i) => (h ? [i] : [])) } as never },
      });
      for (let i = 0, n = 0; i < p.items.length; i++) {
        const right = helped[i] || n++ < Math.round(share * alone);
        const answer = await scriptedAnswer(db, sessionId, i, right);
        const input = { sessionId, index: i, answer, hintShown: false };
        const now = new Date(at.getTime() + i * 20_000);
        await submitAnswer(db, id, input as never, now, seededRng(seed++));
        // A wrong first answer opens help: the child leaves it, as a page closed and opened again.
        await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'pending' WHERE id = ${sessionId}::uuid`;
      }
      await db.practiceSession.updateMany({
        where: { id: sessionId, completedAt: null },
        data: { completedAt: at, questionCount: p.items.length },
      });
      return;
    }
    const topicOf = new Map(
      (
        await db.objective.findMany({
          where: { id: { in: p.items.map((x) => x.objectiveId) } },
          select: { id: true, topicId: true },
        })
      ).map((o) => [o.id, o.topicId]),
    );
    // Looking back asks several topics: each goes as an ordinary round on it would.
    const looked = (objectiveId: string) => {
      const topic = nameOf(topicOf.get(objectiveId)!) ?? "OTHER";
      return s.right({ topic, way: null }, helpedOn.get(topic) ?? []) >= 0.5;
    };
    let nth = 0;
    await db.attempt.createMany({
      data: p.items.map((x, i) => ({
        practiceSessionId: sessionId,
        learnerProfileId: id,
        objectiveId: x.objectiveId,
        questionId: x.questionId,
        questionIndex: i,
        shown: { prompt: `${sessionId}-${i}` },
        answerGiven: "1",
        exampleShown: helped[i],
        isCorrect:
          helped[i] || (share === null ? looked(x.objectiveId) : nth++ < Math.round(share * alone)),
        answeredAt: at,
      })),
    });
    await db.practiceSession.update({
      where: { id: sessionId },
      data: {
        completedAt: at,
        questionCount: p.items.length,
        plan: { ...p, exampleBefore: helped.flatMap((h, i) => (h ? [i] : [])) } as never,
      },
    });
    // Every part of the topic (or, looking back, of the subject) counts as practised that day: which
    // questions a round drew must not change this table.
    const topics = [...new Set(topicOf.values())];
    const parts = await db.objective.findMany({
      where:
        share === null
          ? {
              topic: {
                subject: { topics: { some: { id: { in: topics } } } },
                id: { in: Object.values(ids) },
              },
            }
          : { topicId: { in: topics } },
      select: { id: true },
    });
    for (const { id: objectiveId } of parts)
      await db.mastery.upsert({
        where: { learnerProfileId_objectiveId: { learnerProfileId: id, objectiveId } },
        create: {
          learnerProfileId: id,
          objectiveId,
          level: "getting_started",
          attemptsCount: 1,
          sessionsCount: 1,
          lastPractisedAt: at,
        },
        update: { lastPractisedAt: at },
      });
  }
  const round = async (topic: Name, at: Date) =>
    (await startPractice(db, child, ids[topic], {
      ...drafts,
      now: at,
      size: 10,
      rng: seededRng(seed++),
    }))!;
  /** A sitting of the Brain's own (made up here): only that it happened today matters. */
  const brainSitting = async (topicId: string, kind: "journey" | "checkup", at: Date) => {
    const skill = kind === "journey" ? { skillId: await skillOf(topicId) } : {};
    await db.practiceSession.create({
      data: {
        learnerProfileId: id,
        topicId,
        kind,
        ...skill,
        startedAt: at,
        completedAt: at,
        plan: {},
      },
    });
  };

  for (const [topic, ago, right] of s.before)
    await finish(await round(topic, on(1 - ago)), right / 10, on(1 - ago), false);

  let due = s.due;
  const subjectOf = (t: Name) => (t === "ENG" ? "ENG_HL" : "MATH");
  const said = (t: Name, step: TutorStep): BrainAdvice =>
    adviceFromTutor(
      { topicId: ids[t], subjectCode: subjectOf(t), approved: true, hasPractice: true },
      step,
    );

  async function sit(a: Candidate, at: Date): Promise<string> {
    const topic = nameOf(a.topicId);
    const now = { ...drafts, now: at };
    if (a.source === "look_back") {
      const memory = await startMemory(db, child, { subjectCode: a.subjectCode }, now);
      await finish(memory!, null, at, false);
      return "look back";
    }
    if (a.purpose === "retention_check") {
      due = undefined;
      await brainSitting(a.topicId, "journey", at);
      return `${topic} memory check`;
    }
    if (a.kind === "checkup") {
      await brainSitting(a.topicId, "checkup", at);
      return `${topic} check-up`;
    }
    const way = (a.detail as { way?: HelpWay } | undefined)?.way;
    const hard = await hardObjectives(db, child, a.topicId, now);
    const sessionId = way
      ? (await startHelpRound(db, child, a.topicId, way, hard, { ...now, rng: seededRng(seed++) }))!
      : await round(topic, at);
    const helped = (await topicRounds(db, id)).flatMap((r) =>
      r.topicId === a.topicId && r.way ? [r.way] : [],
    );
    helpedOn.set(topic, helped);
    const share = s.right({ topic, way: way ?? null }, helped);
    await finish(sessionId, share, at, !!way, !!s.leans && !!way);
    const alone = (a.detail as { alone?: true } | undefined)?.alone;
    return `${topic} ${way ?? (alone ? "alone" : a.purpose === "test_preparation" ? "test round" : "round")}`;
  }

  const rows: string[] = [];
  for (let day = 1; day <= 14; day++) {
    if (s.away && day >= s.away[0] && day <= s.away[1]) {
      rows.push("away");
      continue;
    }
    const row: string[] = [];
    for (let turn = 0; turn < s.sittings; turn++) {
      const at = on(day, turn);
      const testing = s.test && day <= s.test[1] ? s.test : null;
      const p = plan(
        {
          today: at.toISOString().slice(0, 10),
          dayKind: "instructional",
          allowDraftContent: true,
          subjects: ["MATH", "ENG_HL"],
          classTopics: Object.fromEntries((s.inClass ?? []).map((t) => [subjectOf(t), ids[t]])),
          noEvidenceYet: false,
          brain: [
            ...(s.inClass ?? []).map((t) => said(t, { kind: "none" })),
            ...(due
              ? [
                  said(due, {
                    kind: "journey",
                    topicId: ids[due],
                    skillId: "s",
                    why: "memory_check",
                  }),
                ]
              : []),
            said("OTHER", {
              kind: "checkup",
              topicId: ids.OTHER,
              why: "discover",
              resume: false,
            } as TutorStep),
          ],
          assessments: testing
            ? [
                {
                  topicId: ids[testing[0]],
                  subjectCode: "MATH",
                  day: on(testing[1]).toISOString().slice(0, 10),
                  approved: true,
                },
              ]
            : [],
          testedSoon: testing && testing[1] - day <= 1 ? [ids[testing[0]]] : [],
          ...(await helpFacts(db, child, { ...drafts, now: at })),
        },
        "home",
      );
      const told = p.forAdults.map((a) =>
        a.reason === WAYS_TRIED ? "[adults: tried]" : "[adults: no way left]",
      );
      const what = p.primary ? await sit(p.primary, at) : "nothing";
      row.push([what, ...new Set(told)].join(" "));
    }
    rows.push(row.join(" | "));
  }
  return rows;
}

/** What was hard stays hard; everything else goes well. */
const never: Story["right"] = ({ topic }) => (["ENG", "OTHER"].includes(topic) ? 0.9 : 0);
const well = () => 0.9;
/** Nothing right on two days in a row, the last of them `ago` days before day 1. */
const twice = (t: Name, ago = 1): Story["before"] => [
  [t, ago + 1, 0],
  [t, ago, 0],
];
/** Days in a row with the same offers become one line. */
const shortly = (rows: string[]) => {
  const out: string[] = [];
  for (let i = 0, j = 0; i < rows.length; i = j) {
    while (rows[j] === rows[i]) j++;
    out.push(`${i + 1 === j ? j : `${i + 1}-${j}`}: ${rows[i]}`);
  }
  return out;
};
/** `or`: a second order the rules also allow, where the draw of the questions decides. */
type Expected = string[] & { or?: string[] };
const either = (one: string[], or: string[]): Expected => Object.assign(one, { or });
const TABLE: [string, Story, Expected][] = [
  [
    "the same calm child, two sittings a day",
    {
      before: [
        ["DIV", 9, 10],
        ["DIV", 5, 10],
        ["DIV", 1, 2],
      ],
      sittings: 2,
      inClass: ["ADD"],
      right: well,
    },
    [
      "1: ADD round | DIV lesson",
      "2: ADD round | DIV alone",
      "3-8: ADD round | ADD round",
      "9: ADD round | look back",
      "10-14: ADD round | ADD round",
    ],
  ],
  [
    "a calm child with one bad round",
    {
      before: [
        ["DIV", 9, 10],
        ["DIV", 5, 10],
        ["DIV", 1, 2],
      ],
      sittings: 1,
      inClass: ["ADD"],
      right: well,
    },
    ["1-14: ADD round"],
  ],
  [
    "three hard topics, one sitting a day",
    {
      before: [...twice("DIV"), ...twice("ADD", 3), ...twice("MUL", 2)],
      sittings: 1,
      inClass: ["ENG"],
      right: never,
    },
    [
      "1: DIV lesson",
      "2: MUL lesson",
      "3: ADD lesson",
      "4: DIV second_way",
      "5: MUL second_way [adults: tried]",
      "6: ADD second_way [adults: tried]",
      "7-14: ENG round [adults: tried]",
    ],
  ],
  [
    "three hard topics, two sittings a day",
    {
      before: [...twice("DIV"), ...twice("ADD", 3), ...twice("MUL", 2)],
      sittings: 2,
      inClass: ["ENG"],
      right: never,
    },
    [
      "1: DIV lesson | ENG round",
      "2: MUL lesson | ENG round",
      "3: ADD lesson | ENG round",
      "4: DIV second_way | ENG round [adults: tried]",
      "5: MUL second_way [adults: tried] | ENG round [adults: tried]",
      "6: ADD second_way [adults: tried] | ENG round [adults: tried]",
      "7-10: ENG round [adults: tried] | ENG round [adults: tried]",
      "11: ENG round [adults: tried] | look back [adults: tried]",
      "12-14: ENG round [adults: tried] | ENG round [adults: tried]",
    ],
  ],
  [
    "two class topics and a memory check that is due",
    {
      before: [
        ["DIV", 12, 9],
        ["ADD", 12, 9],
        ["MUL", 12, 9],
      ],
      sittings: 4,
      inClass: ["ADD", "ENG"],
      due: "DIV",
      right: well,
    },
    [
      "1: ADD round | ENG round | DIV memory check | look back",
      "2-7: ADD round | ENG round | ADD round | ADD round",
      "8: ADD round | ENG round | ADD round | look back",
      "9-14: ADD round | ENG round | ADD round | ADD round",
    ],
  ],
  [
    "right only with the help open",
    { before: twice("DIV"), sittings: 2, inClass: ["ENG"], right: never, leans: true },
    [
      "1: DIV lesson | ENG round",
      "2: DIV second_way | ENG round [adults: no way left]",
      "3-8: ENG round [adults: no way left] | ENG round [adults: no way left]",
      "9: ENG round [adults: no way left] | look back [adults: no way left]",
      "10-14: ENG round [adults: no way left] | ENG round [adults: no way left]",
    ],
  ],
  [
    "better after the second way",
    {
      before: twice("DIV"),
      sittings: 2,
      inClass: ["ENG"],
      right: (x, h) => (x.topic !== "DIV" ? 0.9 : h.includes("second_way") ? 1 : 0),
    },
    // It is over when the evidence reader says so for every part of the topic (evidence/child.ts).
    // The part with two kinds of sum (word problems and rates) had 8 wrong answers before, each other
    // part 4. After a lesson the round now asks its own kind twice more, alone (lesson-first.ts):
    // both wrong with the first lesson, so 6 for one of the other parts. Right answers straight after
    // the second lesson end nothing. An ordinary round then asks that part twice: 2 of 8, 4 of 10,
    // 6 of 10 right, over after three. A lesson on the part with two kinds: asked four times in a
    // round, so 4 of the last 10, then 8, over after two. Looking back comes 7 days later.
    either(
      [
        "1: DIV lesson | ENG round",
        "2: DIV second_way | ENG round",
        "3-5: DIV alone | ENG round",
        "6-11: ENG round | ENG round",
        "12: ENG round | look back",
        "13-14: ENG round | ENG round",
      ],
      [
        "1: DIV lesson | ENG round",
        "2: DIV second_way | ENG round",
        "3-4: DIV alone | ENG round",
        "5-10: ENG round | ENG round",
        "11: ENG round | look back",
        "12-14: ENG round | ENG round",
      ],
    ),
  ],
  [
    "better with the lesson, but not alone the next day",
    {
      before: twice("DIV"),
      sittings: 2,
      inClass: ["ENG"],
      right: (x) => (x.topic === "ENG" || x.way ? 0.9 : 0),
    },
    [
      "1: DIV lesson | ENG round",
      "2: DIV alone | ENG round",
      "3: DIV second_way | ENG round",
      "4: DIV alone | ENG round [adults: tried]",
      "5-10: ENG round [adults: tried] | ENG round [adults: tried]",
      "11: ENG round [adults: tried] | look back [adults: tried]",
      "12-14: ENG round [adults: tried] | ENG round [adults: tried]",
    ],
  ],
  [
    "nothing helps yet",
    { before: twice("DIV"), sittings: 2, inClass: ["ENG"], right: never },
    [
      "1: DIV lesson | ENG round",
      "2: DIV second_way | ENG round [adults: tried]",
      "3-8: ENG round [adults: tried] | ENG round [adults: tried]",
      "9: ENG round [adults: tried] | look back [adults: tried]",
      "10-14: ENG round [adults: tried] | ENG round [adults: tried]",
    ],
  ],
  [
    "nothing helps yet, every answer really given",
    { before: twice("DIV"), sittings: 2, inClass: ["ENG"], right: never, real: true },
    // Worked out from the rules before the run, not read from it: the same order as when the answers
    // are written straight into the database (the row above). Two bad rounds on two days are
    // persistent; one way a day, never the same again; both ways really seen, so adults are told from
    // the second sitting of day 2; no smaller step, because nothing right never left the easiest
    // level. All four parts were last practised on day 2, so looking back comes on day 9.
    [
      "1: DIV lesson | ENG round",
      "2: DIV second_way | ENG round [adults: tried]",
      "3-8: ENG round [adults: tried] | ENG round [adults: tried]",
      "9: ENG round [adults: tried] | look back [adults: tried]",
      "10-14: ENG round [adults: tried] | ENG round [adults: tried]",
    ],
  ],
  [
    "a slip in a good round, then one bad round, every answer really given",
    {
      before: [
        ["DIV", 9, 10],
        ["DIV", 5, 9],
        ["DIV", 1, 1],
      ],
      sittings: 1,
      inClass: ["ENG"],
      right: well,
      real: true,
    },
    // Also worked out before the run: one bad round is never persistent (whichever level is read, the
    // round before it was not a bad one), so the class topic keeps the one sitting of each day.
    ["1-14: ENG round"],
  ],
  [
    "a test on the hard topic on day 5",
    { before: twice("DIV"), sittings: 2, inClass: ["ENG"], test: ["DIV", 5], right: never },
    [
      "1: DIV lesson | ENG round",
      "2: DIV second_way | ENG round [adults: tried]",
      "3-8: ENG round [adults: tried] | ENG round [adults: tried]",
      "9: ENG round [adults: tried] | look back [adults: tried]",
      "10-14: ENG round [adults: tried] | ENG round [adults: tried]",
    ],
  ],
  [
    "away from day 3 to day 9",
    { before: twice("DIV"), sittings: 1, inClass: ["ENG"], away: [3, 9], right: never },
    ["1: DIV lesson", "2: DIV second_way", "3-9: away", "10-14: ENG round [adults: tried]"],
  ],
];

describe("fourteen days of invitations", () => {
  it.each(TABLE)(
    "%s",
    async (_, story, days) => {
      const seen = shortly(await play(story));
      expect([[...days], days.or]).toContainEqual(seen);
    },
    300_000,
  );
});
