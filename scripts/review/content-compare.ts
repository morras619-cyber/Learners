/**
 * Two content snapshots side by side (content-snapshot.ts): what went, what came, what changed. Pure:
 * no files, no app code. One rule above all (founder, 1 January 2027): a loss is a loss. It is never
 * taken off against a gain, and an explained loss stays in the list.
 */
export type Lang = "en" | "af";
/** How a question is explained in one language. For sums made by code: the share of those looked at. */
export type Support = {
  /** What two questions must share to be about the same skill; null when no rule is sure. */
  kind: string | null;
  lesson: string | null;
  taught: number;
  /** Explained in a second, different way. */
  two: number;
};
export type Question = {
  id: string;
  /** "made": a kind of sum made by code. "checkup": a kind of check-up question. */
  source: "tap" | "written" | "made" | "checkup";
  subject: string;
  grade: number;
  topic: string;
  objective: string;
  format: string;
  wording: string;
  marking: string;
  /** Held back: no child is asked it. */
  held?: boolean;
  /** Somebody doubts it. Its mark still counts; only its mix-up is never a reason (doubted-questions.ts). */
  doubted?: boolean;
  puzzle?: boolean;
  /** How many different ones it gives (1, or up to the most that is ever needed). */
  different: number;
  by: Partial<Record<Lang, Support>>;
};
export type Snapshot = {
  format: "content-snapshot-1";
  name: string;
  /** What this version does not have. */
  notRead: string[];
  enough: { lesson: number; alone: number; later: number };
  questions: Question[];
  retired: { id: string; by: string | null; why: string }[];
  objectives: { id: string; subject: string; grade: number }[];
  /** Passed by an independent AI reader, by written record. Never a teacher. */
  reviewed: { id: string; source: string }[];
  /** deploy/database-approval.json: which content version may be put in which database. */
  gate: { preview: string | null; production: string | null } | null;
};

export const LANGS = ["en", "af"] as const;
/** What can be lost. The first three belong to a question, the rest to an objective. */
export const MEASURES = {
  question: "questions children can be asked",
  teaching: "questions with a lesson",
  "second way": "questions with two ways of explaining",
  "enough alone": "objectives with enough own questions (alone + later)",
  "enough with lesson": "objectives with enough own questions (lesson + alone + later)",
  "enough in topic": "objectives with enough in their topic (alone + later)",
  "enough in topic with lesson": "objectives with enough in their topic (lesson + alone + later)",
  objective: "objectives in the plan",
} as const;
export type Measure = keyof typeof MEASURES;
/**
 * Two questions of these "kinds" are not about the same skill. "clue" is a lesson made from any
 * question's own hint (src/practice/words/clue.ts), and true or false is a way of asking, "not
 * something a child practises" (ASKING_ONLY in src/practice/look-again.ts).
 */
export const NOT_ONE_SKILL = ["clue", "true-parts", "true-all"];
const ENOUGH: Measure[] = [
  "enough alone",
  "enough with lesson",
  "enough in topic",
  "enough in topic with lesson",
];

type Place = { subject: string; grade: number; objective: string };
/** One thing in one language, before and after. `loss` or `gain` says which way it went. */
export type Change = Place & {
  /** The question, or the objective. */
  id: string;
  lang: Lang;
  measure: Measure;
  from: number;
  to: number;
  note?: string;
};

export const usable = (q: Question | undefined): q is Question => !!q && !q.held;
const byId = (s: Snapshot) => new Map(s.questions.map((q) => [q.id, q]));

/** The question that stands in for this id now: itself, or the end of its chain of replacements. */
export function standIn(id: string, after: Snapshot): Question | null {
  const now = byId(after);
  const next = new Map(after.retired.map((r) => [r.id, r.by]));
  const seen = new Set<string>();
  for (let at: string | null | undefined = id; at && !seen.has(at); at = next.get(at)) {
    seen.add(at);
    const q = now.get(at);
    if (q && !next.has(at)) return q;
  }
  return null;
}

/** Per objective and language: the most usable, different questions of one kind. */
export function enoughOf(s: Snapshot) {
  const own = new Map<string, number>();
  const wide = new Map<string, number>();
  const kinds = new Map<string, Set<string>>();
  for (const q of s.questions) {
    if (!usable(q) || q.puzzle || q.source === "written" || q.source === "checkup") continue;
    for (const lang of LANGS) {
      const kind = q.by[lang]?.kind;
      if (!kind || NOT_ONE_SKILL.includes(kind)) continue;
      const o = `${q.objective} ${lang}`;
      const t = `${q.topic} ${lang} ${kind}`;
      own.set(`${o} ${kind}`, (own.get(`${o} ${kind}`) ?? 0) + q.different);
      wide.set(t, (wide.get(t) ?? 0) + q.different);
      kinds.set(o, (kinds.get(o) ?? new Set()).add(kind));
    }
  }
  const most = (ns: (number | undefined)[]) => Math.max(0, ...ns.map((n) => n ?? 0));
  return (objective: string, lang: Lang) => {
    const mine = [...(kinds.get(`${objective} ${lang}`) ?? [])];
    const topic = objective.replace(/-\d+$/, "");
    return {
      own: most(mine.map((k) => own.get(`${objective} ${lang} ${k}`))),
      topic: most(mine.map((k) => wide.get(`${topic} ${lang} ${k}`))),
    };
  };
}

/** Which of the four "enough" this objective reaches, with the number it was read from. */
function reaches(s: Snapshot, rule: Snapshot["enough"]) {
  const of = enoughOf(s);
  const check = rule.alone + rule.later;
  return (objective: string, lang: Lang) => {
    const n = of(objective, lang);
    const has: [Measure, number, boolean][] = [
      ["enough alone", n.own, n.own >= check],
      ["enough with lesson", n.own, n.own >= check + rule.lesson],
      ["enough in topic", n.topic, n.topic >= check],
      ["enough in topic with lesson", n.topic, n.topic >= check + rule.lesson],
    ];
    return has;
  };
}

export type Comparison = ReturnType<typeof compare>;
export function compare(before: Snapshot, after: Snapshot) {
  const was = byId(before);
  const now = byId(after);
  const retiredNow = new Map(after.retired.map((r) => [r.id, r]));
  const retiredBefore = new Set(before.retired.map((r) => r.id));
  const losses: Change[] = [];
  const gains: Change[] = [];
  const corrected: {
    id: string;
    wording: boolean;
    marking: boolean;
    moved?: string;
    made: boolean;
  }[] = [];
  const replaced: { id: string; by: string; why: string }[] = [];
  const gone: { id: string; why: string }[] = [];
  const kindChanged: { id: string; lang: Lang; from: string; to: string }[] = [];
  const put = (c: Change) => {
    if (c.to < c.from) losses.push(c);
    if (c.to > c.from) gains.push(c);
  };
  const claimed = new Set<string>();

  for (const q of before.questions) {
    let next = now.get(q.id) && !retiredNow.has(q.id) ? now.get(q.id)! : null;
    let note: string | undefined;
    if (next) {
      const [wording, marking] = [q.wording !== next.wording, q.marking !== next.marking];
      const moved = q.objective !== next.objective ? next.objective : undefined;
      if (wording || marking || moved)
        corrected.push({ id: q.id, wording, marking, moved, made: q.source === "made" });
    } else {
      const r = retiredNow.get(q.id);
      next = r ? standIn(q.id, after) : null;
      // A question that was there already, or stands in for another one, fills no second gap.
      if (next && (was.has(next.id) || claimed.has(next.id))) {
        note = `retired; ${next.id} was there already`;
        next = null;
      } else if (next) {
        replaced.push({ id: q.id, by: next.id, why: r!.why });
        note = `replaced by ${next.id}`;
      } else note = r ? "retired without a replacement" : "no longer in the files";
      if (!next) gone.push({ id: q.id, why: r?.why || note });
    }
    if (next) claimed.add(next.id);
    if (next && next.objective !== q.objective) {
      // Gone for this objective, and new for the other one.
      note = `moved to ${next.objective}`;
      for (const c of changes(null, next)) gains.push(c);
      next = null;
    }
    if (next?.held && !q.held) note = `${note ? `${note}; ` : ""}held back`;
    for (const c of changes(q, next)) put({ ...c, ...(note && { note }) });
    for (const lang of LANGS) {
      const [a, b] = [q.by[lang], next?.by[lang]];
      if (a?.lesson && b?.lesson && a.lesson !== b.lesson)
        kindChanged.push({ id: next!.id, lang, from: a.lesson, to: b.lesson });
    }
  }
  const standIns = new Set(replaced.map((r) => r.by));
  const added = after.questions.filter(
    (q) => !was.has(q.id) && !standIns.has(q.id) && !retiredNow.has(q.id),
  );
  for (const q of added) for (const c of changes(null, q)) put(c);

  // ---- objectives: enough questions, by the rule of the newer version for both
  const reachA = reaches(before, after.enough);
  const reachB = reaches(after, after.enough);
  const planned = new Map([...before.objectives, ...after.objectives].map((o) => [o.id, o]));
  const inPlan = (s: Snapshot) => new Set(s.objectives.map((o) => o.id));
  const [planA, planB] = [inPlan(before), inPlan(after)];
  for (const o of planned.values()) {
    const place = { id: o.id, subject: o.subject, grade: o.grade, objective: o.id };
    const there = [planA.has(o.id), planB.has(o.id)].map(Number);
    if (there[0] !== there[1])
      put({ ...place, lang: "en", measure: "objective", from: there[0], to: there[1] });
    for (const lang of LANGS) {
      const b = reachB(o.id, lang);
      reachA(o.id, lang).forEach(([measure, n, yes], i) => {
        const [, m, still] = b[i];
        if (yes !== still)
          put({
            ...place,
            lang,
            measure,
            from: +yes,
            to: +still,
            note: `${n} before, ${m} after`,
          });
      });
    }
  }
  const newlyRetired = after.retired.filter((r) => !retiredBefore.has(r.id));
  return { losses, gains, corrected, replaced, gone, added, kindChanged, newlyRetired };
}

/** What a child can have of this question, before and after, per language. Null: there is none. */
function changes(a: Question | null, b: Question | null): Change[] {
  const q = (a ?? b)!;
  const at = { id: q.id, subject: q.subject, grade: q.grade, objective: q.objective };
  const has = (x: Question | null, lang: Lang, of: (s: Support) => number) =>
    x && usable(x) && x.by[lang] ? of(x.by[lang]) : 0;
  const of: [Measure, (s: Support) => number][] = [
    ["question", () => 1],
    ["teaching", (s) => s.taught],
    ["second way", (s) => s.two],
  ];
  return LANGS.flatMap((lang) =>
    of.map(([measure, f]) => ({
      ...at,
      lang,
      measure,
      from: has(a, lang, f),
      to: has(b, lang, f),
    })),
  ).filter((c) => c.from !== c.to);
}

/**
 * AT RISK, NOT LOST: objectives with enough questions now, that would fall below it if every doubted
 * question turned out to be wrong. Read from the newer version alone, so an old doubt stays in sight.
 */
export function atRisk(s: Snapshot) {
  const doubted = s.questions.filter((q) => q.doubted && usable(q));
  const all = reaches(s, s.enough);
  const sure = reaches({ ...s, questions: s.questions.filter((q) => !q.doubted) }, s.enough);
  const objectives: Change[] = s.objectives.flatMap((o) =>
    LANGS.flatMap((lang) => {
      const without = sure(o.id, lang);
      return all(o.id, lang).flatMap(([measure, from, yes], i) => {
        const [, to, still] = without[i];
        const place = { id: o.id, subject: o.subject, grade: o.grade, objective: o.id };
        return yes && !still ? [{ ...place, lang, measure, from, to }] : [];
      });
    }),
  );
  return { doubted, objectives };
}

// ---- subject, grade, objective ------------------------------------------------------------------

export type Row = {
  key: string;
  lang: Lang;
  measure: Measure;
  before: number;
  after: number;
  lost: number;
  gained: number;
};
type Key = (p: Place) => string;

/** Every count of one snapshot, by place, language and measure. */
function counts(s: Snapshot, rule: Snapshot["enough"], key: Key) {
  const n = new Map<string, number>();
  const add = (p: Place, lang: Lang, measure: Measure) => {
    const k = `${key(p)}\t${lang}\t${measure}`;
    n.set(k, (n.get(k) ?? 0) + 1);
  };
  for (const q of s.questions)
    for (const lang of LANGS) {
      const x = q.by[lang];
      if (!usable(q) || !x) continue;
      add(q, lang, "question");
      // For a sum made by code: a lesson for every one that was looked at.
      if (x.taught === 1) add(q, lang, "teaching");
      if (x.two === 1) add(q, lang, "second way");
    }
  const reach = reaches(s, rule);
  for (const o of s.objectives) {
    const p = { subject: o.subject, grade: o.grade, objective: o.id };
    add(p, "en", "objective");
    for (const lang of LANGS)
      for (const [measure, , yes] of reach(o.id, lang)) if (yes) add(p, lang, measure);
  }
  return n;
}

/** Every place where anything is counted, with what was lost and gained there: never one sum. */
export function rows(before: Snapshot, after: Snapshot, c: Comparison, key: Key): Row[] {
  const [a, b] = [counts(before, after.enough, key), counts(after, after.enough, key)];
  const tally = (list: Change[]) => {
    const n = new Map<string, number>();
    for (const x of list) {
      const k = `${key(x)}\t${x.lang}\t${x.measure}`;
      n.set(k, (n.get(k) ?? 0) + 1);
    }
    return n;
  };
  const [lost, gained] = [tally(c.losses), tally(c.gains)];
  return [...new Set([...a.keys(), ...b.keys(), ...lost.keys()])].sort().map((k) => {
    const [place, lang, measure] = k.split("\t") as [string, Lang, Measure];
    const at = (m: Map<string, number>) => m.get(k) ?? 0;
    return {
      ...{ key: place, lang, measure },
      ...{ before: at(a), after: at(b), lost: at(lost), gained: at(gained) },
    };
  });
}
/** Went down, or lost something behind a gain. */
export const reduced = (r: Row) => r.after < r.before || r.lost > 0;

// ---- the register of explained losses -----------------------------------------------------------

export type Entry = {
  /** Question or objective ids. */
  ids: string[];
  lost: Measure[];
  /** Left out: in both languages. */
  lang?: Lang;
  why: string;
  plan: string;
  state: "open" | "restored";
  recorded: string;
};
export type Register = { note: string; entries: Entry[] };

export const explains = (e: Entry, c: Pick<Change, "id" | "lang" | "measure">) =>
  e.state === "open" &&
  e.ids.includes(c.id) &&
  e.lost.includes(c.measure) &&
  (!e.lang || e.lang === c.lang);

/** Everything the check refuses, in plain words. Empty: nothing is unexplained. */
export function problems(c: Comparison, after: Snapshot, register: Register): string[] {
  const out: string[] = [];
  const { entries } = register;
  for (const e of entries) {
    const name = e.ids?.[0] ?? "an entry without ids";
    if (!e.ids?.length || !e.lost?.length) out.push(`Register, ${name}: say which ids lost what.`);
    for (const m of e.lost ?? [])
      if (!(m in MEASURES)) out.push(`Register, ${name}: "${m}" is not something that is counted.`);
    if (!e.why?.trim() || !e.plan?.trim()) out.push(`Register, ${name}: say why, and the plan.`);
    if (e.state !== "open" && e.state !== "restored")
      out.push(`Register, ${name}: the state is "open" or "restored".`);
    if (e.state === "restored")
      for (const x of notBack(e, after)) out.push(`Register: ${x} is called restored, and is not.`);
  }
  for (const l of c.losses)
    if (!entries.some((e) => explains(e, l)))
      out.push(
        `${l.id} (${l.lang}) lost "${l.measure}"${l.note ? `: ${l.note}` : ""}. Not in the register.`,
      );
  for (const r of after.retired)
    if (
      !usable(standIn(r.id, after) ?? undefined) &&
      !entries.some(
        (e) => e.state === "open" && e.ids.includes(r.id) && e.lost.includes("question"),
      )
    )
      out.push(
        `${r.id} is retired, no question children can be asked replaces it, and no open entry says so.`,
      );
  return [...new Set(out)];
}

/** What a "restored" entry says is back, and is not. */
function notBack(e: Entry, after: Snapshot): string[] {
  const reach = reaches(after, after.enough);
  const plan = new Set(after.objectives.map((o) => o.id));
  return e.ids.flatMap((id) =>
    e.lost.flatMap((m) => {
      const q = standIn(id, after);
      const langs = e.lang ? [e.lang] : LANGS.filter((l) => !q || q.by[l]);
      const back = langs.every((lang) => {
        if (m === "objective") return plan.has(id);
        if (ENOUGH.includes(m)) return reach(id, lang).some(([x, , yes]) => x === m && yes);
        const s = usable(q ?? undefined) ? q!.by[lang] : undefined;
        return !!s && (m === "question" || (m === "teaching" ? s.taught === 1 : s.two === 1));
      });
      return back ? [] : [`${id}, "${m}",`];
    }),
  );
}
