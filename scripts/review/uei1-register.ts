/**
 * UEI1: the one objective-level coverage register (docs/review/uei1/register.csv).
 *
 * Two kinds of column. COMPUTED ones are read here from a seeded database and the question files, every
 * time. JUDGED ones (how far the app can ask it, what blocks it, who is next ...) were written by the
 * UEI1 subject audits and are kept as they stand in the register. Nothing here is read by the app.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/uei1-register.ts            rewrite the computed columns
 *   npx tsx --tsconfig tsconfig.json scripts/review/uei1-register.ts --check    fail if they differ
 *   ... --audits <folder>    first build: take the judged columns from the audits' own CSV files
 *   ... --totals             print the tables of docs/review/uei1/README.md
 *
 * It only reads the database. Use a local one, seeded from the same commit.
 */
import { readdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createDb } from "@/db/client";
import { questionFiles } from "@/db/seed";
import { PACKS } from "@/learning/packs";
import { parseConfig } from "@/lib/config";
import { askedQuestions } from "@/practice/words/bank";
import { lessonsFor } from "@/practice/words/choose";
import { readQuestionFile } from "@/questions/import";

const FILE = "docs/review/uei1/register.csv";
/** Written by the audits; everything else is computed. */
const JUDGED = [
  "assessable",
  "assessableNote",
  "misconceptionNote",
  "secondTeachingNote",
  "prerequisites",
  "laterCheck",
  "transfer",
  "blocker",
  "nextOwner",
  "auditBasis",
] as const;
const COMPUTED = [
  "objective",
  "subject",
  "language",
  "grade",
  "term",
  "topic",
  "sourceDocument",
  "sourcePage",
  "contentStatus",
  "held",
  "tier",
  "difficultySignal",
  "reasonSignal",
  "taughtChain",
  "templates",
  "tapQuestions",
  "typedQuestions",
  "writtenQuestions",
  "questionIds",
  "mixUpCodes",
  "lessonKinds",
  "questionsWithLesson",
  "questionsWithSecondWay",
  "checkupSkills",
  "checkupItems",
  "packs",
] as const;
type Row = Record<string, string>;

const quote = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
function parse(text: string): Row[] {
  const rows: string[][] = [[]];
  let cell = "";
  let inside = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inside) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') inside = false;
      else cell += c;
    } else if (c === '"') inside = true;
    else if (c === ",") {
      rows.at(-1)!.push(cell);
      cell = "";
    } else if (c === "\n") {
      rows.at(-1)!.push(cell);
      cell = "";
      rows.push([]);
    } else if (c !== "\r") cell += c;
  }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

/** "Q1-Q8 W1": the ids without the objective they start with; a later version keeps its own mark. */
function shortIds(objective: string, ids: string[]): string {
  const rest = ids
    .map((id) => id.replace(`${objective}-`, ""))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const out: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    const m = /^([A-Z]+)(\d+)$/.exec(rest[i]);
    let j = i;
    while (m && rest[j + 1] === `${m[1]}${Number(m[2]) + (j + 1 - i)}`) j++;
    out.push(j > i + 1 ? `${rest[i]}-${rest[j]}` : rest.slice(i, j + 1).join(" "));
    i = j;
  }
  return out.join(" ");
}

const languageOf = (subject: string) =>
  subject.startsWith("AFR") ? "af" : subject.startsWith("ENG") ? "en" : "en+af";

/** The audits' own column names, for the first build only. */
function fromAudits(folder: string): Map<string, Row> {
  const out = new Map<string, Row>();
  for (const f of readdirSync(folder).filter((x) => x.endsWith(".csv")))
    for (const r of parse(readFileSync(join(folder, f), "utf8"))) {
      if (out.has(r.objective)) throw new Error(`${r.objective} is in two audits`);
      const [, word, note] = /^(\w+):?\s*([\s\S]*)$/.exec(r.assessable) ?? [];
      out.set(r.objective, {
        assessable: word,
        assessableNote: note,
        misconceptionNote: r.misconceptions,
        secondTeachingNote: r.secondTeaching,
        prerequisites: r.prerequisites,
        laterCheck: r.laterCheck,
        transfer: r.transfer,
        blocker: r.blocker,
        nextOwner: r.nextOwner,
        auditBasis: r.basis.replace(/[;,].*$/, (x) => (x.includes("sampled") ? " + sampled" : x)),
      });
    }
  return out;
}

async function computed(): Promise<Row[]> {
  const db = createDb(parseConfig(process.env).databaseUrl);
  const classroom = new Set(
    questionFiles().flatMap((p) => readQuestionFile(p).classroomOnly.map((c) => c.objective)),
  );
  // One question can be asked in two languages: it has a lesson when it has one in either.
  const lessons = new Map<string, { kinds: Set<string>; second: boolean }>();
  for (const q of askedQuestions(process.cwd())) {
    const real = lessonsFor(q).filter((l) => l.kind !== "clue");
    if (real.length === 0) continue;
    const seen = lessons.get(q.id) ?? { kinds: new Set<string>(), second: false };
    real.forEach((l) => seen.kinds.add(l.kind));
    seen.second ||= real.some((l) => l.another);
    lessons.set(q.id, seen);
  }
  const holds = readFileSync("data/approval/hold-list.json", "utf8");
  const found = await db.objective.findMany({
    include: {
      sourceDocument: true,
      skillLinks: { include: { skill: true } },
      diagnosticItems: { include: { skill: true } },
      questions: { where: { status: { not: "retired" } } },
      topic: { include: { subject: true, grade: true, term: true } },
    },
  });
  await db.$disconnect();
  const order = (r: (typeof found)[number]) => [
    r.topic.subject.code,
    String(r.topic.grade.number),
    String(r.topic.term.number),
    r.code,
  ];
  found.sort((a, b) => {
    const [x, y] = [order(a), order(b)];
    const i = x.findIndex((v, k) => v !== y[k]);
    return i < 0 ? 0 : x[i].localeCompare(y[i], "en", { numeric: true });
  });
  return found.map((o) => {
    type Content = { format?: string; mixUps?: Record<string, string> } | null;
    const content = (q: (typeof o.questions)[number]) => q.content as Content;
    const authored = o.questions.filter((q) => q.source === "authored");
    const typed = authored.filter((q) => content(q)?.format === "type_word");
    const written = authored.filter((q) =>
      ["written", "on_paper", "type_short"].includes(content(q)?.format ?? ""),
    );
    const tap = authored.length - typed.length - written.length;
    const templates = o.questions.filter((q) => q.source === "template");
    const taught = authored.flatMap((q) => lessons.get(q.authoredKey ?? "") ?? []);
    const skills = new Map(
      [...o.skillLinks, ...o.diagnosticItems].map((l) => [l.skill.code, l.skill.kind]),
    );
    const target = [...skills].filter(([, kind]) => kind === "target").map(([code]) => code);
    const asked = templates.length + tap + typed.length;
    const fractions = target.some((code) => code.startsWith("FR6-"));
    // One rule for every subject (README, "The levels"). A level is never given for what is only drafted
    // or switched off, and never for the same generic signal in one subject and not in another.
    const tier =
      asked === 0 || classroom.has(o.code) ? "C0" : fractions ? "C4" : target.length ? "C2" : "C1";
    const signal = target.length
      ? "check-up skill"
      : tier === "C0"
        ? "none"
        : skills.size
          ? "ordinary practice; also an earlier step in a check-up"
          : "ordinary practice";
    return {
      objective: o.code,
      subject: o.topic.subject.code,
      language: languageOf(o.topic.subject.code),
      grade: String(o.topic.grade.number),
      term: String(o.topic.term.number),
      topic: o.topic.code,
      sourceDocument: o.sourceDocument.title,
      sourcePage: String(o.sourcePage ?? ""),
      contentStatus: o.status,
      held: holds.includes(`"${o.code}"`) ? "hold list" : "",
      tier,
      difficultySignal: signal,
      reasonSignal: fractions ? "likely mix-up (check-up rule)" : "none",
      taughtChain: fractions
        ? "check-up loop and journey"
        : target.length
          ? "check-up loop; journey refused under v4.3"
          : tier === "C0"
            ? "none"
            : "help in ordinary practice only",
      templates: templates.map((q) => q.templateKey).join(" "),
      tapQuestions: String(tap),
      typedQuestions: String(typed.length),
      writtenQuestions: String(written.length),
      questionIds: shortIds(
        o.code,
        authored.map((q) => q.authoredKey ?? q.id),
      ),
      mixUpCodes: [...new Set(authored.flatMap((q) => Object.values(content(q)?.mixUps ?? {})))]
        .sort()
        .join(" "),
      lessonKinds: [...new Set(taught.flatMap((t) => [...t.kinds]))].sort().join(" "),
      questionsWithLesson: templates.length ? "see note" : String(taught.length),
      questionsWithSecondWay: templates.length
        ? "see note"
        : String(taught.filter((t) => t.second).length),
      checkupSkills: [...skills]
        .map(([code, kind]) => `${code}(${kind})`)
        .sort()
        .join(" "),
      checkupItems: String(o.diagnosticItems.length),
      packs: PACKS.filter((p) => target.some((code) => p.covers(code)))
        .map((p) => p.key)
        .join(" "),
    };
  });
}

function totals(rows: Row[]) {
  const TIERS = ["C0", "C1", "C2", "C3", "C4", "C5"];
  const table = (name: string, key: (r: Row) => string) => {
    console.log(`\n| ${name} | All | ${TIERS.join(" | ")} |\n|---|${"--:|".repeat(7)}`);
    const by = Map.groupBy(rows, key);
    for (const [k, rs] of [...by, ["**All**", rows] as const])
      console.log(
        `| ${k} | ${rs.length} | ${TIERS.map((t) => rs.filter((r) => r.tier === t).length).join(" | ")} |`,
      );
  };
  table("Subject", (r) => r.subject);
  table("Subject and grade", (r) => `${r.subject} ${r.grade}`);
  for (const k of [
    "assessable",
    "difficultySignal",
    "contentStatus",
    "sourceDocument",
    "auditBasis",
  ]) {
    console.log(`\n${k}`);
    for (const [v, rs] of Map.groupBy(rows, (r) => r[k]))
      console.log(`- ${v || "(none)"}: ${rs.length}`);
  }
  const sum = (k: string) => rows.reduce((n, r) => n + Number(r[k]), 0);
  console.log(
    `\ntap ${sum("tapQuestions")}, typed ${sum("typedQuestions")}, written ${sum("writtenQuestions")}`,
  );
  const n = (f: (r: Row) => boolean) => rows.filter(f).length;
  console.log(
    `asked, with no lesson at all: ${n((r) => r.tier !== "C0" && r.questionsWithLesson === "0")}`,
  );
  console.log(
    `asked, with no second way: ${n((r) => r.tier !== "C0" && r.questionsWithSecondWay === "0")}`,
  );
}

async function main() {
  const at = process.argv.indexOf("--audits");
  const before = existsSync(FILE) ? parse(readFileSync(FILE, "utf8")) : [];
  const judged =
    at > 0 ? fromAudits(process.argv[at + 1]) : new Map(before.map((r) => [r.objective, r]));
  const rows = (await computed()).map((r): Row => {
    const j = judged.get(r.objective);
    if (!j) throw new Error(`${r.objective}: no audit has looked at it`);
    return { ...r, ...Object.fromEntries(JUDGED.map((k) => [k, j[k]])) };
  });
  if (judged.size !== rows.length)
    throw new Error(`${judged.size} objectives audited, ${rows.length} in the curriculum`);
  const head = [...COMPUTED, ...JUDGED];
  const text = [head, ...rows.map((r) => head.map((k) => quote(r[k] ?? "")))]
    .map((r) => r.join(","))
    .join("\n");
  if (process.argv.includes("--totals")) totals(rows);
  if (process.argv.includes("--check")) {
    if (readFileSync(FILE, "utf8") !== `${text}\n`) throw new Error(`${FILE} is out of date`);
    console.log(`${FILE}: ${rows.length} objectives, up to date`);
  } else {
    writeFileSync(FILE, `${text}\n`);
    console.log(`\n${FILE}: ${rows.length} objectives written`);
  }
}
void main();
