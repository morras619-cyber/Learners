/**
 * ONE PICTURE OF THE CONTENT OF THIS VERSION, from files only (founder, 1 January 2027): every question
 * with its lesson, so that two versions can be laid side by side (content-report.ts).
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/content-snapshot.ts out.json [--name "4417c6f"]
 *
 * To look at an OLDER version, copy this one file into that version's scripts/review/ and run it there.
 * So it imports only what older versions have too; what may be missing is tried, and named in
 * `notRead` when it is not there. It opens no database: what only a database knows is not in it.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { readTopicMap } from "@/curriculum/topic-map";
import { questionFiles, TOPIC_MAPS } from "@/db/seed";
import { RULES } from "@/diagnosis/evidence";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { LEVELS, questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { askedQuestions } from "@/practice/words/bank";
import { lessonsFor } from "@/practice/words/choose";
import { wordKind } from "@/practice/words/kinds";
import type { Lang, Question, Snapshot, Support } from "./content-compare";

type Json = Record<string, unknown>;
const LANGS = ["en", "af"] as const;
/** Sums made by code: so many looked at for a lesson, at each of the three levels. */
const DRAWS = 8;
/** docs/specs/uei-scale-plan.md, section 2: "3 in the lesson, 5 alone, 3 later". */
const IN_THE_LESSON = 3;
const MOST = IN_THE_LESSON + RULES.recheck.questions + RULES.retention.questions;
/** Written records that name the questions an independent reader (AI, never a teacher) passed. */
const REVIEW_RECORDS = ["docs/review/holds/life-skills-recheck-2026-12-22.md"];

const json = (path: string) => JSON.parse(readFileSync(path, "utf8")) as Json;
const sorted = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(sorted)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([k, x]) => [k, sorted(x)]),
        )
      : v;
const hash = (v: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(sorted(v)) ?? "null")
    .digest("hex")
    .slice(0, 12);

/** "ENGHL-G4-T1-02-01" or "G4-T1-05-01": the topic is everything before the last number. */
const topicOf = (objective: string) => objective.replace(/-\d+$/, "");
const placeOf = (objective: string) => ({
  subject: /^(.*?)-?G[1-7]-/.exec(objective)?.[1] || "MATH",
  grade: Number(/G([1-7])-/.exec(objective)![1]),
  topic: topicOf(objective),
  objective,
});

const notRead: string[] = [];
/** Something only newer versions have: tried, never needed. */
async function maybe<T>(what: string, load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (e) {
    notRead.push(`${what}: ${(e as Error).message.split(/ imported from |\n/)[0]}`);
    return null;
  }
}

/** What a hand-written question says (wording), and all that decides the mark (everything else). */
function parts(q: Json, passages: Json) {
  const words: Json = { passage: passages[q.passage as string] };
  const rest: Json = { ...q };
  delete rest.id;
  delete rest.objective;
  delete rest.passage;
  for (const l of LANGS) {
    const block = q[l] as Json | undefined;
    if (!block) continue;
    const { options, targets, accept, model, points, ...say } = block;
    words[l] = say;
    rest[l] = { options, targets, accept, model, points };
  }
  return { wording: hash(words), marking: hash(rest) };
}

async function main() {
  const [out, ...args] = process.argv.slice(2);
  if (!out || out.startsWith("--"))
    throw new Error("Say where to write: content-snapshot.ts out.json");
  const at = args.indexOf("--name");
  const questions: Question[] = [];
  const retired: Snapshot["retired"] = [];

  const held = await maybe("questions held back", () => import("@/curriculum/held-content"));
  const doubts = await maybe(
    "questions somebody doubts",
    () => import("@/evidence/doubted-questions"),
  );
  const subjects = await maybe("drawn subject lessons", () => import("@/practice/subjects"));
  const attached = await maybe(
    "list of drawn lessons",
    () => import("@/practice/subjects/attached"),
  );
  const flags = (id: string) => ({
    ...(held?.HELD_QUESTIONS.has(id) && { held: true }),
    ...(doubts?.doubted(id) && { doubted: true }),
  });

  // ---- hand-written questions: tapped or typed, and written answers
  const support = new Map<string, Partial<Record<Lang, Support>>>();
  for (const q of askedQuestions(process.cwd())) {
    const drawn = subjects?.subjectLessons(q) ?? [];
    const words = lessonsFor(q);
    const lessons: { another?: unknown[] }[] = [...drawn, ...words];
    const list = attached?.ATTACHED as Record<string, { kind: string }> | undefined;
    support.set(q.id, {
      ...support.get(q.id),
      [q.language]: {
        kind: list?.[q.id] ? `drawn ${list[q.id].kind}` : wordKind(q),
        lesson: drawn.length ? `drawn ${drawn[0].kind}` : (words[0]?.kind ?? null),
        taught: lessons.length ? 1 : 0,
        two: lessons.some((l) => l.another?.length) ? 1 : 0,
      },
    });
  }
  const tap = questionFiles();
  const written = tap
    .map((p) => p.replace(/\.json$/, "-written.json"))
    .filter((p) => existsSync(p));
  for (const path of [...tap, ...written]) {
    const file = json(path);
    const own = file.language as Lang | undefined;
    const passages = {
      ...(path.endsWith("-written.json") && (json(path.replace("-written", "")).passages as Json)),
      ...(file.passages as Json),
    };
    for (const q of file.questions as (Json & {
      id: string;
      objective: string;
      format: string;
    })[]) {
      const none = { kind: null, lesson: null, taught: 0, two: 0 };
      const langs = own ? [own] : LANGS.filter((l) => q[l]);
      questions.push({
        id: q.id,
        source: path.endsWith("-written.json") ? "written" : "tap",
        ...placeOf(q.objective),
        format: q.format,
        ...parts(q, passages),
        ...flags(q.id),
        different: 1,
        by: Object.fromEntries(langs.map((l) => [l, support.get(q.id)?.[l] ?? none])),
      });
    }
    for (const s of (file.superseded ?? []) as { id: string; by?: string; why?: string }[])
      retired.push({ id: s.id, by: s.by ?? null, why: s.why ?? "" });
  }

  // ---- questions made by code: one per objective and kind of sum
  const templates = readdirSync("data/curriculum").filter((f) =>
    f.endsWith("_question_templates.json"),
  );
  for (const f of templates.sort()) {
    const file = json(`data/curriculum/${f}`) as {
      questions: { objectiveCode: string; templateKey: string; type: string; params: unknown }[];
    };
    for (const q of file.questions) {
      const id = `${q.objectiveCode}/${q.templateKey}`;
      const place = placeOf(q.objectiveCode);
      const seed = parseInt(hash(id).slice(0, 7), 16);
      const make = (level: 1 | 2 | 3, n: number, l: Lang) =>
        questionAtLevel(q.templateKey, q.params, level, seededRng(seed + n), messagesFor(l));
      const says: unknown[] = [];
      const marks: unknown[] = [];
      const by: Question["by"] = {};
      for (const l of LANGS) {
        let taught = 0;
        let two = 0;
        for (let n = 0; n < DRAWS * 3; n++) {
          const own = make(((n % 3) + 1) as 1 | 2 | 3, n, l);
          says.push(own.prompt, own.workedStep);
          marks.push(own.answer, "choices" in own ? own.choices : null);
          const steps = own.facts?.kind === "steps" ? own.facts.steps.map((x) => x.say) : [];
          const lesson = howToLesson(q.templateKey, {
            own: { ...own, answer: String(own.answer), says: steps },
            params: q.params,
            grade: place.grade,
            // Its own numbers: another lesson never changes which question is looked at.
            rng: seededRng(seed + 100_000 + n),
            m: messagesFor(l),
            h: howToMessagesFor(l),
          });
          if (lesson) taught++;
          if (lesson?.another.length) two++;
        }
        const all = DRAWS * 3;
        const lesson = taught ? q.templateKey : null;
        by[l] = { kind: q.templateKey, lesson, taught: taught / all, two: two / all };
      }
      // How many different ones there are, at the level that has the fewest; counted up to MOST.
      const different = LEVELS.map((level) => {
        const seen = new Set<string>();
        for (let n = 0; n < 60 && seen.size < MOST; n++) {
          const x = make(level, n, "en");
          const choices = "choices" in x ? [...x.choices].sort() : null;
          seen.add(JSON.stringify([x.prompt, choices, x.visual, x.answer]));
        }
        return seen.size;
      });
      questions.push({
        id,
        source: "made",
        ...place,
        format: q.type,
        wording: hash(says),
        marking: hash([q.type, q.params, marks]),
        ...(/^puzzle\./.test(q.templateKey) && { puzzle: true }),
        different: Math.min(...different),
        by,
      });
    }
  }

  // ---- kinds of check-up question (Grade 6 fractions and the skill-gap journeys)
  const journeys = existsSync("data/journeys")
    ? readdirSync("data/journeys").map((f) => `data/journeys/${f}`)
    : [];
  const seen = new Map<string, number>();
  for (const path of ["data/diagnostics/grade6_fractions.json", ...journeys.sort()]) {
    const file = json(path) as { items?: Json[]; forms?: Json[] };
    for (const q of file.items ?? file.forms ?? []) {
      const name = `${q.skill}/${q.generator ?? q.id}`;
      const n = (seen.get(name) ?? 0) + 1;
      seen.set(name, n);
      const { hint, story, ...rest } = q;
      const none = { kind: null, lesson: null, taught: 0, two: 0 };
      questions.push({
        id: n > 1 ? `${name}~${n}` : name,
        source: "checkup",
        ...placeOf(q.objectiveCode as string),
        format: String(q.category),
        wording: hash([hint, story]),
        marking: hash(rest),
        ...(heldForms().has(name) && { held: true }),
        different: 1,
        by: { en: none, af: none },
      });
    }
  }

  const objectives: Snapshot["objectives"] = [];
  for (const path of TOPIC_MAPS) {
    const map = await readTopicMap(path);
    for (const o of map.objectives)
      objectives.push({ id: o.code, subject: map.source.subject_code, grade: map.source.grade });
  }
  const gate = existsSync("deploy/database-approval.json")
    ? (json("deploy/database-approval.json").approved as Snapshot["gate"])
    : null;
  const snapshot: Snapshot = {
    format: "content-snapshot-1",
    name: at >= 0 ? args[at + 1] : "this version",
    notRead,
    enough: {
      lesson: IN_THE_LESSON,
      alone: RULES.recheck.questions,
      later: RULES.retention.questions,
    },
    questions: questions.sort((a, b) => (a.id < b.id ? -1 : 1)),
    retired,
    objectives,
    reviewed: reviewed(),
    gate,
  };
  writeFileSync(out, JSON.stringify(snapshot));
  console.log(
    `${snapshot.name}: ${questions.length} questions, ${retired.length} retired, ${objectives.length} objectives -> ${out}`,
  );
  for (const x of notRead) console.log(`Not in this version: ${x}`);
}

/** Check-up questions on the founder's hold list ("FR6-EQUIV/simplify"). */
function heldForms(): Set<string> {
  const path = "data/approval/hold-list.json";
  const holds = existsSync(path) ? (json(path).holds as { kind: string; key: string }[]) : [];
  return new Set(holds.filter((h) => h.kind === "diagnostic_item").map((h) => h.key));
}

/** The ids in a record's own table whose row says PASS. */
function reviewed(): Snapshot["reviewed"] {
  return REVIEW_RECORDS.filter((p) => existsSync(p)).flatMap((source) =>
    readFileSync(source, "utf8")
      .split("\n")
      .filter((l) => l.startsWith("|") && /\| PASS\b/.test(l))
      .map((l) => ({ id: l.split("|")[1].trim(), source })),
  );
}

void main();
