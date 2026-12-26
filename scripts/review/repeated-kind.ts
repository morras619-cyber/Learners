/**
 * Question 452 (PROPOSED, switched off): the repeated-kind rule, off ("v4.3-b51") against on
 * ("v4.3-b51-kind"), with made-up children in every draft journey and in Grade 6 fractions. The real
 * engine and the real questions; reads only. Simulated children only: this shows what the software
 * does, never what real children learn.
 * Run: npx tsx --tsconfig tsconfig.json scripts/review/repeated-kind.ts [runs per case] [only] [askAgain]
 * [only]: the start of a child's name, as a regular expression ("" for all).
 */
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  PROPOSED_REPEATED_KIND,
} from "@/learning/engine/b51/rules";
import { B51_NOT_YET_NOTES, kindsInRequest } from "@/learning/engine/b51/review";
import { decisionWords, type ParentDecision } from "@/learning/engine/parent-words";
import type { SubjectPack } from "@/learning/engine/pack";
import type { VisitFacts } from "@/learning/engine/types";
import { runJourney, type Learner, type RunOptions } from "@/learning/journeys/fingerprint";
import { JOURNEYS } from "@/learning/journeys/load";
import { grade6Fractions, mixUpBlocked, v4MixUpKinds } from "@/learning/packs/grade6-fractions";
import checkKinds from "../../data/engine/grade6-fractions-check-kinds.json";
import type { ChosenQuestion } from "@/learning/packs/grade6-fractions-questions";

export const OFF = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
export const ON = { ...ENGINE_RULES_V43_B51_KIND, entryQuestions: 0 };
// To compare other numbers than the proposed ones (never stored, never used by the app).
if (process.argv[4])
  ON.repeatedKind = { ...PROPOSED_REPEATED_KIND, askAgain: Number(process.argv[4]) };

/** A wrong answer of the right shape: the last number is one more. */
export function wrong(q: ChosenQuestion["question"]) {
  if (q.type === "multiple_choice") return q.choices.find((x) => x.key !== q.answer)!.key;
  const a = q.answer.replace(/(\d)[ \u00a0](?=\d{3})/g, "$1");
  return a.replace(/\d+(?!.*\d)/, (n) => String(Number(n) + 1));
}

type Now = Parameters<Learner>[2];
type Child = {
  /** The chance of a right first try. "unsure": the child says "I'm not sure yet". */
  right: (c: ChosenQuestion, now: Now) => number | "unsure";
  /** Whether the child really can do every kind of the skill alone on that day. */
  able: (now: Pick<Now, "day" | "taught" | "lessons">, lastPractice: number) => boolean;
  /** Whether what the child can do ever changes ("still improving" is untrue if not). */
  learns: boolean;
  run?: () => RunOptions;
  /** How many questions of a kind exist, when fewer than the pack has. */
  pool?: Record<string, number>;
};
/** The chance of guessing right: one of the choices, or almost never for a typed answer. */
const guess = (c: ChosenQuestion) =>
  c.question.type === "multiple_choice" ? 1 / c.question.choices.length : 0.02;
/**
 * The pack with only so many questions of a kind: when they are used up it asks another kind, as the
 * packs do. (The kind then counts as asked often, so the pack's own turn-taking passes it by.)
 */
function limited(pack: SubjectPack, pool: Record<string, number>): SubjectPack {
  return {
    ...pack,
    choose: (o) => {
      const gone = Object.keys(pool).filter(
        (form) => o.asked.filter((a) => a.form === form).length >= pool[form],
      );
      const c = pack.choose(o);
      if (!gone.includes(c.form)) return c;
      const often = gone.flatMap((form) =>
        Array.from({ length: 200 }, (_, i) => ({ form, key: `used-up-${i}` })),
      );
      const other = pack.choose({
        ...o,
        request: { ...o.request, kind: "new" },
        exampleForm: undefined,
        asked: [...o.asked, ...often],
      });
      if (gone.includes(other.form)) throw new Error("no fresh question of another kind");
      return other;
    },
  };
}
const helped = (now: Now) => now.req.hintBefore || now.req.exampleBefore;

/** A new child for each run, so what it remembers is its own. `kind`: the kind it gets wrong. */
export const CHILDREN: Record<string, (kind: string, seed: number) => Child> = {
  "1 understands": () => ({ right: () => 1, able: () => true, learns: false }),
  "2 careless, 1 slip in 20": () => ({ right: () => 0.95, able: () => true, learns: false }),
  "2b careless, 1 slip in 10": () => ({ right: () => 0.9, able: () => true, learns: false }),
  "2c careless, 1 slip in 5": () => ({ right: () => 0.8, able: () => true, learns: false }),
  "3 always wrong on one kind": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) ? 0 : 1),
    able: () => false,
    learns: false,
  }),
  "3b wrong 4 times in 5 on one kind": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) ? 0.2 : 1),
    able: () => false,
    learns: false,
  }),
  "3c wrong on one kind, learns it when that kind is taught": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) && !now.taught.includes(kind) ? 0 : 1),
    able: (now) => now.taught.includes(kind),
    learns: true,
  }),
  // Guesses: a tap question by picking a choice, a typed one hardly ever right.
  "3d guesses one kind": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) ? guess(c) : 1),
    able: () => false,
    learns: false,
  }),
  "3e guesses everything": () => ({ right: guess, able: () => false, learns: false }),
  // Only a few questions of one kind exist. Two misses early on, on two days; then all right.
  "3f few questions of one kind, two misses, then all right": (kind) => {
    const days = new Set<number>();
    return {
      right: (c, now) => {
        if (c.form !== kind || helped(now) || days.size >= 2) return 1;
        days.add(now.day);
        return 0;
      },
      able: () => true,
      learns: true,
      pool: { [kind]: 3 },
    };
  },
  "3g few questions of one kind, always wrong on it": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) ? 0 : 1),
    able: () => false,
    learns: false,
    pool: { [kind]: 3 },
  }),
  // A quarter right until the earlier idea was taught (in another journey), then able.
  "4 an earlier idea is missing": () => {
    let waited = 0;
    let since = -1;
    const visit: RunOptions["visit"] = (req, trace): VisitFacts => {
      if (since < 0 && req.reason === "earlier-first" && ++waited > 5) since = trace.answers.length;
      if (since < 0) return { earlier: "open" };
      return { earlier: trace.answers.length - since < 5 ? "reassess" : "reassessed" };
    };
    return {
      right: (c, now) => (since >= 0 ? 1 : helped(now) ? 0.6 : 0.25),
      able: () => since >= 0,
      learns: true,
      run: () => ({ visit }),
    };
  },
  "4b an earlier idea is missing, nothing to teach it with": () => ({
    right: (c, now) => (helped(now) ? 0.6 : 0.25),
    able: () => false,
    learns: false,
    run: () => ({ visit: () => ({ earlier: "unavailable" }) }),
  }),
  "5 right only with help": () => ({
    right: (c, now) => (helped(now) ? 1 : 0.2),
    able: () => false,
    learns: false,
  }),
  // Forgets after four days without this skill; a lesson brings it back.
  "6 understands, then forgets": () => {
    let last = 0;
    let lessons = 0;
    let lost = false;
    const look = (day: number, n: number) => {
      if (day - last > 4) lost = true;
      if (n > lessons) lost = false;
      lessons = n;
    };
    return {
      right: (c, now) => {
        look(now.day, now.lessons);
        last = now.day;
        return lost ? 0.2 : 1;
      },
      able: () => !lost,
      learns: true,
    };
  },
  "7 cannot use it in a new situation": () => ({
    right: (c, now) => (now.req.purpose === "transfer" ? 0 : 1),
    able: () => true,
    learns: false,
  }),
  // One day in four is a bad day: "not sure" to everything, and home early; back 1 to 3 days later.
  "8 bad days, stops": (_k, seed) => {
    const bad = (day: number) => {
      const x = Math.imul((day + 1) ^ (seed * 7919), 2654435761);
      return ((x ^ (x >>> 15)) >>> 0) % 4 === 0;
    };
    return {
      right: (c, now) => (bad(now.day) ? "unsure" : 1),
      able: () => true,
      learns: false,
      run: () => ({ nextDay: (day, rng) => day + (bad(day) ? 1 + Math.ceil(rng() * 2) : 1) }),
    };
  },
  "9 comes about once in ten days": (kind) => ({
    right: (c, now) => (c.form === kind && !helped(now) ? 0 : 1),
    able: () => false,
    learns: false,
    run: () => ({ nextDay: (day, rng) => day + 7 + Math.floor(rng() * 7) }),
  }),
  // Everything right, but only three sittings: too little to say anything.
  "9b three sittings, then stops coming": () => {
    let visits = 1;
    return {
      right: () => 1,
      able: () => true,
      learns: false,
      run: () => ({ nextDay: (day) => (++visits > 3 ? 1_000 : day + 1) }),
    };
  },
};

export type Place = { key: string; pack: SubjectPack; skill: string; code: string | null };
export const DRAFT: Place[] = JOURNEYS.map((j) => ({
  key: j.file.pack.key,
  pack: j.pack,
  skill: j.file.skills.find((s) => s.kind === "target")!.code,
  code: null,
}));
/** Grade 6 fractions: each skill gap; the app does not start these under the v4.3 rules. */
export const GAPS: Place[] = [
  ...["FR6-COMPARE", "FR6-EQUIV", "FR6-ADDSUB", "FR6-MIXED", "FR6-OF"]
    .filter((s) => grade6Fractions.blocked(s, null) === null)
    .map((skill) => ({ key: skill, pack: grade6Fractions, skill, code: null })),
];
/** The only journeys the app can start under these rules (engine/store.ts: a mix-up is needed). */
export const MIXUPS: Place[] = [
  ...Object.keys(checkKinds.mixUps)
    .filter((code) => mixUpBlocked(code) === null)
    .map((code) => ({
      key: code,
      pack: grade6Fractions,
      skill: v4MixUpKinds(code).kinds[0].skill,
      code,
    })),
];
export function kindsOf(p: Place) {
  const k = p.pack.checkKinds(p.skill, p.code);
  return [...new Set([...k.kinds, ...k.application].map((x) => x.form))];
}

export function one(
  p: Place,
  make: (typeof CHILDREN)[string],
  kind: string,
  seed: number,
  on: boolean,
) {
  const child = make(kind, seed);
  const says: { day: number; able: boolean }[] = [];
  let lastPractice = 0;
  const learner: Learner = (c, rng, now) => {
    const r = child.right(c, now);
    const roll = rng();
    says.push({ day: now.day, able: child.able(now, lastPractice) });
    lastPractice = now.day;
    return r === "unsure" ? null : roll < r ? c.question.answer : wrong(c.question);
  };
  const pack = child.pool ? limited(p.pack, child.pool) : p.pack;
  const r = runJourney(pack, p.skill, learner, seed, seed % 2 ? "af" : "en", false, {
    code: p.code,
    ...child.run?.(),
    rules: on ? ON : OFF,
    opts: {},
  });
  const { decisions, answers } = r.trace;
  const alone = decisions.filter((d) => d.kind === "independent-confirmed");
  /** What was true of the child at the last answer a decision rests on (or at the latest one). */
  const trueAt = (d: (typeof decisions)[number]) =>
    says[d.evidence.length ? Math.max(...d.evidence) : says.length - 1].able;
  const first = alone[0];
  const until = first ? answers.filter((a) => a.day <= first.day) : answers;
  // Every sentence the parent reads about this journey, checked against what is true.
  const untrue: string[] = [];
  for (const d of decisions) {
    const ok =
      d.kind === "independent-confirmed" ||
      d.kind === "remembered" ||
      d.kind === "alone-while-practising"
        ? trueAt(d)
        : d.kind === "parent-suggested"
          ? !trueAt(d)
          : d.kind === "not-yet-confirmed" && d.note.startsWith("still improving")
            ? child.learns
            : true;
    // What a sentence says about kinds of question is checked on its own, against the answers.
    if (!kindsTrue(answers, d)) untrue.push(`kinds: ${d.note}`);
    if (!ok) {
      const row = { kind: d.kind.replaceAll("-", "_"), note: d.note, evidence: d.evidence };
      untrue.push(decisionWords(row as unknown as ParentDecision, "Lee", answers));
    }
  }
  return {
    wronglyAble: alone.some((d) => !trueAt(d)),
    able: alone.length > 0,
    asked: decisions.find((d) => d.kind === "parent-suggested") ?? null,
    untrue,
    questions: until.length,
    days: new Set(until.map((a) => a.day)).size,
    total: answers.length,
    totalDays: r.days.length,
    taught: r.taught,
    finished: r.outcome !== null,
    ranOut: r.ranOut,
    noneLeft: decisions.some((d) => d.note === B51_NOT_YET_NOTES.noneLeft),
    // Questions alone on one day (checks; memory checks are a sitting of their own).
    over: tooMany(answers),
    decisions,
    trace: r.trace,
  };
}

const tooMany = (answers: ReturnType<typeof runJourney>["trace"]["answers"]) => {
  const n = new Map<number, number>();
  for (const a of answers) if (a.purpose === "check") n.set(a.day, (n.get(a.day) ?? 0) + 1);
  return Math.max(0, ...n.values()) > ON.checks.perDay;
};

/** The sentences about kinds: each named kind went wrong on two days, and the number is right. */
function kindsTrue(
  answers: ReturnType<typeof runJourney>["trace"]["answers"],
  d: { day: number; note: string },
) {
  const said =
    kindsInRequest(d.note) ??
    (d.note === B51_NOT_YET_NOTES.oneKind
      ? "one"
      : d.note === B51_NOT_YET_NOTES.moreKinds
        ? "more"
        : null);
  const any = d.note === B51_NOT_YET_NOTES.kindFirst || d.note === B51_NOT_YET_NOTES.noneLeft;
  if (!said && !any) return true;
  const forms = [...new Set(answers.map((a) => a.form))].filter((form) => {
    const own = answers.filter(
      (a) =>
        a.form === form &&
        !a.helped &&
        a.day <= d.day &&
        ["after-explain", "practice", "check", "later-check"].includes(a.purpose),
    );
    const last = own.findLastIndex((a) => !a.correct);
    return (
      new Set(own.filter((a) => !a.correct).map((a) => a.day)).size >= 2 &&
      own.slice(last + 1).filter((a) => a.correct && a.purpose.endsWith("check")).length <
        ON.repeatedKind!.askAgain
    );
  });
  return any ? forms.length > 0 : said === "one" ? forms.length === 1 : forms.length > 1;
}

const NEEDS_KIND = /^(3[^e]|9 )/;

export function compare(places: Place[], name: string, runs: number) {
  const sum = {
    held: 0,
    runs: 0,
    off: tally(),
    on: tally(),
    extraQ: 0,
    extraDays: 0,
    both: 0,
    looked: 0,
  };
  for (const p of places)
    for (const kind of NEEDS_KIND.test(name) ? kindsOf(p) : [""])
      for (let seed = 1; seed <= runs; seed++) {
        const off = one(p, CHILDREN[name], kind, seed, false);
        const on = one(p, CHILDREN[name], kind, seed, true);
        sum.runs++;
        add(sum.off, off);
        add(sum.on, on);
        if (off.able && !off.wronglyAble && !on.able) sum.held++;
        if (off.able && on.able && !off.wronglyAble) {
          sum.both++;
          sum.extraQ += on.questions - off.questions;
          sum.extraDays += on.days - off.days;
          if (on.questions !== off.questions) sum.looked++;
        }
      }
  return sum;
}
function tally() {
  return {
    wronglyAble: 0,
    able: 0,
    asked: 0,
    untrue: 0,
    total: 0,
    totalDays: 0,
    unfinished: 0,
    ranOut: 0,
    noneLeft: 0,
    over: 0,
  };
}
function add(t: ReturnType<typeof tally>, r: ReturnType<typeof one>) {
  t.wronglyAble += Number(r.wronglyAble);
  t.able += Number(r.able);
  t.asked += Number(!!r.asked);
  t.untrue += Number(r.untrue.length > 0);
  t.total += r.total;
  t.totalDays += r.totalDays;
  t.unfinished += Number(!r.finished);
  t.ranOut += Number(r.ranOut);
  t.noneLeft += Number(r.noneLeft);
  t.over += Number(r.over);
}

function main() {
  const runs = Number(process.argv[2] ?? 100);
  /** Optional: only the children whose name starts like this (to run several at once). */
  const only = new RegExp(`^(${process.argv[3] ?? ""})`);
  const pct = (n: number, of: number) =>
    `${n} of ${of} (${((100 * n) / Math.max(1, of)).toFixed(1)}%)`;
  for (const [title, places] of [
    ["The 14 draft journeys", DRAFT],
    ["Grade 6 fractions, skill gaps (not reachable in the app)", GAPS],
    ["Grade 6 fractions, mix-ups (reachable in the app)", MIXUPS],
  ] as const) {
    console.log(`\n## ${title}: ${places.map((p) => p.key).join(", ")}`);
    for (const name of Object.keys(CHILDREN).filter((n) => only.test(n))) {
      const s = compare(places, name, NEEDS_KIND.test(name) ? Math.ceil(runs / 4) : runs);
      const both = (k: keyof typeof s.off) =>
        `off ${pct(s.off[k], s.runs)}, on ${pct(s.on[k], s.runs)}`;
      console.log(
        [
          `\n${name} (${s.runs} pairs)`,
          `wrongly able: ${both("wronglyAble")}`,
          `able: ${both("able")}`,
          `rightly able without the rule, held back by it: ${pct(s.held, s.runs)}`,
          `ended because no new question of the kind was left: on ${pct(s.on.noneLeft, s.runs)}; more than two alone on a day: off ${s.off.over}, on ${s.on.over}`,
          `grown-up asked: ${both("asked")}`,
          `an untrue sentence for the parent: ${both("untrue")}`,
          `until "able" (rightly, both): changed ${s.looked} of ${s.both}, extra questions ${(s.extraQ / Math.max(1, s.both)).toFixed(2)}, extra days ${(s.extraDays / Math.max(1, s.both)).toFixed(2)}`,
          `whole journey: questions off ${(s.off.total / s.runs).toFixed(1)}, on ${(s.on.total / s.runs).toFixed(1)}; days off ${(s.off.totalDays / s.runs).toFixed(1)}, on ${(s.on.totalDays / s.runs).toFixed(1)}; not ended: off ${s.off.unfinished}, on ${s.on.unfinished}; no new question left: off ${s.off.ranOut}, on ${s.on.ranOut}`,
        ].join("\n  "),
      );
    }
    if (process.argv[3]) continue;
    // The table of question 452 again: kinds where most journeys still end in "able".
    let off = 0;
    let on = 0;
    let all = 0;
    const n = Math.max(20, Math.ceil(runs / 4));
    for (const p of places)
      for (const kind of kindsOf(p)) {
        all++;
        const count = (sw: boolean) =>
          Array.from({ length: n }, (_, i) =>
            one(p, CHILDREN["3 always wrong on one kind"], kind, i + 1, sw),
          ).filter((r) => r.able).length;
        if (count(false) > n / 2) off++;
        if (count(true) > n / 2) on++;
      }
    console.log(
      `\nKinds not noticed (more than half "able"): off ${off} of ${all}, on ${on} of ${all}`,
    );
  }
}
if (process.argv[1]?.endsWith("repeated-kind.ts")) main();
