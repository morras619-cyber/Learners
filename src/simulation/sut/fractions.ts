/**
 * SYNTHETIC LEARNER SIMULATION (S1), part 2 of 4: the Learners system under test.
 *
 * This drives the REAL Learners code, unchanged: the Grade 6 fractions question generators and
 * marking (src/diagnosis/generators.ts), the evidence rules (src/diagnosis/evidence.ts) and the
 * Learning Brain (src/learning/brain.ts). No database, no accounts, no real records: every answer
 * comes from a simulated respondent, and everything is kept in memory.
 *
 * It knows nothing about the respondent except what a screen would: it shows a question and
 * receives a tap or typed answer (or "not sure"). The respondent's `tag` is stored, never read.
 *
 * The calendar (per Grade 6 skill, all skills on the same days) is a SIMULATION CHOICE that
 * follows the order Learners offers activities (check-up, practise with hints, practise on my
 * own, show what you learnt, the later re-check). It is not a claim about how children use the app.
 */
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import {
  misconceptionFindings,
  wordProblemFinding,
  type Category,
  type EvidenceAttempt,
} from "@/diagnosis/evidence";
import {
  GENERATORS,
  generateDx,
  isGeneratorKey,
  markDx,
  type DxQuestion,
} from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import {
  familiarFlags,
  understandSkill,
  type ActivityKind,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
  type SkillHistory,
} from "@/learning/brain";
import { seededRng } from "@/practice/numbers";

/** What a respondent is shown: exactly what a child sees. */
export type View = {
  prompt: string;
  kind: "choice" | "number" | "fraction";
  choices?: { key: string; label: string }[];
};
export type AskContext = {
  skill: string;
  category: Category;
  day: number;
  activity: ActivityKind;
  hint: boolean;
  attempt: number;
};
export type Reply = { raw: string | null; tag?: unknown };
export interface Respondent {
  answer(view: View, ctx: AskContext): Reply;
  /** Learners shows the right answer (practice and help, never in a check-up). */
  sawAnswer(view: View, correctRaw: string): void;
  /** Learners gave help on this skill (a hint and an explanation after a wrong answer). */
  afterHelp(skill: string): void;
}

/** The part of the Brain's conclusion the simulation reads. Injectable so tests can break it. */
export type BrainConclusion = {
  understanding: { level: string; pattern: string };
  evidence: { mixUps: { code: string; status: string }[] };
  next: { step: string };
};
export type BrainFn = (h: SkillHistory, familiar: readonly boolean[], now: Date) => BrainConclusion;
export const realBrain: BrainFn = understandSkill;

export const PILOT_SKILLS = [
  "FR6-COMPARE",
  "FR6-EQUIV",
  "FR6-ADDSUB",
  "FR6-MIXED",
  "FR6-OF",
  "FR6-PERCENT",
] as const;

type Item = (typeof diagnostics.items)[number] & { use?: string };
export type ItemRef = {
  id: string;
  skill: string;
  category: Category;
  generator: string;
  params: unknown;
  recheck: boolean;
};

export function pilotItems(): ItemRef[] {
  return (diagnostics.items as Item[])
    .filter((i) => (PILOT_SKILLS as readonly string[]).includes(i.skill))
    .map((i) => ({
      id: `${i.skill}:${i.category}:${i.generator}:${i.use ?? "practice"}`,
      skill: i.skill,
      category: i.category as Category,
      generator: i.generator,
      params: i.params,
      recheck: i.use === "recheck",
    }));
}

/** The calendar. Day numbers from the first day. */
export const CALENDAR: { day: number; activity: ActivityKind; questions: number; label: string }[] =
  [
    {
      day: 0,
      activity: "checkup",
      questions: 0,
      label: "check-up (each practice question kind once)",
    },
    {
      day: 1,
      activity: "guided",
      questions: 6,
      label: "practise with hints (help after a wrong answer)",
    },
    {
      day: 2,
      activity: "independent",
      questions: 6,
      label: "practise on my own (2 of 6 are questions seen before)",
    },
    { day: 3, activity: "independent", questions: 6, label: "practise on my own" },
    { day: 4, activity: "retest", questions: 5, label: "show what you learnt (re-check kinds)" },
    { day: 12, activity: "retest", questions: 3, label: "the later re-check, 8 days on" },
  ];
/** Which day-2 questions repeat a check-up question exactly (to expose memorising). */
const REPEATS_ON_DAY_2 = [0, 3];

const START = Date.parse("2026-02-02T07:00:00Z"); // 09:00 in South Africa
const DAY = 24 * 3600_000;
const at = (day: number, n: number) => new Date(START + day * DAY + n * 60_000);
const endOf = (day: number) => new Date(START + day * DAY + 10 * 3600_000);

function seedOf(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join("/")) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function viewOf(q: DxQuestion): View {
  return {
    prompt: q.prompt,
    kind: q.type === "multiple_choice" ? "choice" : q.type === "numeric" ? "number" : "fraction",
    choices: q.type === "multiple_choice" ? q.choices : undefined,
  };
}

/** The same key Learners uses to spot a question seen before (src/learning/fractions-brain.ts). */
export function simQuestionKey(generator: string, q: DxQuestion): string {
  return JSON.stringify([
    generator,
    q.prompt,
    q.type === "multiple_choice" ? q.choices : null,
    q.answer,
  ]);
}

export type LoggedAnswer = HistoryAnswer & {
  skill: string;
  day: number;
  itemId: string;
  prompt: string;
  raw: string | null;
  familiar: boolean;
  unmarkable: boolean;
  tag: unknown;
};
export type Snapshot = {
  day: number;
  level: string;
  pattern: string;
  mixUps: { code: string; status: string }[];
  next: string;
  /** The level worked out again on the same day with every "practise with hints" answer, help
   * try and hints session removed (help must never count towards doing it alone). */
  levelWithoutGuided: string;
  /** The level worked out again with every answer to a question seen before removed. */
  levelWithoutFamiliar: string;
};
export type SkillRun = {
  skill: string;
  answers: LoggedAnswer[];
  helpTries: HistoryHelpTry[];
  snapshots: Snapshot[];
};
export type SystemRun = {
  skills: SkillRun[];
  /** Topic-wide findings at the end, from every counted answer (Stage 22 rules). */
  topicMixUps: { code: string; status: string; skills: string[] }[];
  wordProblems: { flagged: boolean };
};

/**
 * Run the calendar for one respondent. `runSeed` picks the questions; the same seed gives the
 * same questions to every respondent (a fair comparison between learners).
 */
export function runSystem(
  respondent: Respondent,
  runSeed: number,
  brain: BrainFn = realBrain,
): SystemRun {
  const m = messagesFor("en");
  const items = pilotItems();
  const all: LoggedAnswer[] = [];
  const tries: (HistoryHelpTry & { skill: string })[] = [];
  const sessions: (HistorySession & { skill: string })[] = [];
  const seenOnDay0 = new Map<string, { item: ItemRef; seed: number }[]>();
  let n = 0;

  for (const slot of CALENDAR) {
    for (const skill of PILOT_SKILLS) {
      const practice = items.filter((i) => i.skill === skill && !i.recheck);
      const recheck = items.filter((i) => i.skill === skill && i.recheck);
      const plan: { item: ItemRef; seed: number }[] = [];
      if (slot.activity === "checkup") {
        for (const item of practice) plan.push({ item, seed: seedOf(runSeed, slot.day, item.id) });
        seenOnDay0.set(skill, plan);
      } else {
        const pool = slot.activity === "retest" ? recheck : practice;
        for (let k = 0; k < slot.questions; k++) {
          const earlier = seenOnDay0.get(skill) ?? [];
          if (slot.day === 2 && REPEATS_ON_DAY_2.includes(k) && earlier.length) {
            plan.push(earlier[REPEATS_ON_DAY_2.indexOf(k) % earlier.length]);
          } else {
            const item = pool[(k + slot.day) % pool.length];
            plan.push({ item, seed: seedOf(runSeed, slot.day, item.id, k) });
          }
        }
      }
      const startedAt = at(slot.day, n);
      for (const { item, seed } of plan) {
        if (!isGeneratorKey(item.generator)) throw new Error(`Unknown generator ${item.generator}`);
        const q = generateDx(item.generator, item.params, seededRng(seed), m);
        const view = viewOf(q);
        const hint = slot.activity === "guided";
        const ctx: AskContext = {
          skill,
          category: item.category,
          day: slot.day,
          activity: slot.activity,
          hint,
          attempt: 0,
        };
        const reply = respondent.answer(view, ctx);
        const marked = reply.raw === null ? null : markDx(q, reply.raw);
        const correct = !!marked && marked.ok && marked.correct;
        const key = simQuestionKey(item.generator, q);
        const answerAt = at(slot.day, n++);
        all.push({
          at: answerAt,
          activity: slot.activity,
          questionKey: key,
          form: item.id,
          category: item.category,
          correct,
          notSure: reply.raw === null,
          misconception: marked && marked.ok ? marked.misconception : null,
          couldShow: GENERATORS[item.generator].reveals,
          multipleChoice: q.type === "multiple_choice",
          hintBefore: hint,
          exampleBefore: false,
          skill,
          day: slot.day,
          itemId: item.id,
          prompt: q.prompt,
          raw: reply.raw,
          familiar: false,
          unmarkable: !!marked && !marked.ok,
          tag: reply.tag,
        });
        if (slot.activity === "guided" && !correct) {
          // The help ladder: an explanation, then the same question again.
          respondent.afterHelp(skill);
          const again = respondent.answer(view, { ...ctx, attempt: 1 });
          const m2 = again.raw === null ? null : markDx(q, again.raw);
          tries.push({
            skill,
            at: at(slot.day, n++),
            step: "again",
            questionKey: key,
            correct: !!m2 && m2.ok && m2.correct,
            gaveUp: again.raw === null,
          });
        }
        if (slot.activity !== "checkup") respondent.sawAnswer(view, q.answer);
      }
      sessions.push({ skill, kind: slot.activity, startedAt, completedAt: at(slot.day, n) });
    }
  }

  const flags = familiarFlags(all, tries);
  all.forEach((a, i) => (a.familiar = flags[i]));

  const skills: SkillRun[] = PILOT_SKILLS.map((skill) => {
    const mine = all.filter((a) => a.skill === skill);
    const myTries = tries.filter((t) => t.skill === skill);
    const mySessions = sessions.filter((s) => s.skill === skill);
    const snapshots: Snapshot[] = CALENDAR.map(({ day }) => {
      const end = endOf(day);
      const ans = mine.filter((a) => a.at <= end);
      const h: SkillHistory = {
        answers: ans,
        helpTries: myTries.filter((t) => t.at <= end),
        sessions: mySessions.filter((s) => s.startedAt <= end),
      };
      const b = brain(
        h,
        ans.map((a) => a.familiar),
        end,
      );
      const noGuided = ans.filter((a) => a.activity !== "guided");
      const withoutGuided = brain(
        {
          answers: noGuided,
          helpTries: [],
          sessions: h.sessions.filter((s) => s.kind !== "guided"),
        },
        noGuided.map((a) => a.familiar),
        end,
      );
      const notFamiliar = ans.filter((a) => !a.familiar);
      const withoutFamiliar = brain(
        { ...h, answers: notFamiliar },
        notFamiliar.map(() => false),
        end,
      );
      return {
        day,
        level: b.understanding.level,
        pattern: b.understanding.pattern,
        mixUps: b.evidence.mixUps.map((x) => ({ code: x.code, status: x.status })),
        next: b.next.step,
        levelWithoutGuided: withoutGuided.understanding.level,
        levelWithoutFamiliar: withoutFamiliar.understanding.level,
      };
    });
    return { skill, answers: mine, helpTries: myTries, snapshots };
  });

  // Topic-wide (Stage 22 report rules): every counted answer, i.e. not "practise with hints".
  const counted: EvidenceAttempt[] = all
    .filter((a) => a.activity !== "guided")
    .map((a) => ({
      skillCode: a.skill,
      itemId: a.itemId,
      category: a.category,
      correct: a.correct,
      notSure: a.notSure,
      misconception: a.misconception,
      couldShow: a.couldShow,
      multipleChoice: a.multipleChoice,
      at: a.at,
    }));
  return {
    skills,
    topicMixUps: misconceptionFindings(counted).map((f) => ({
      code: f.code,
      status: f.status,
      skills: f.skills,
    })),
    wordProblems: { flagged: wordProblemFinding(counted).flagged },
  };
}
