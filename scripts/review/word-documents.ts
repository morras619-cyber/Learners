/**
 * One Word document per subject with every practice question, for teachers to review:
 *   npx tsx scripts/review/word-documents.ts [output folder]   (default docs/review/word)
 * Needs pandoc. Uses the same review sheets as `npm run review:questions`, adds each
 * objective's wording, page and topic from the topic maps, and a mark line per question.
 * Maths questions are made by code, so its document shows each question kind with three
 * examples and their answers (English and Afrikaans).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TOPIC_MAPS, questionFiles } from "@/db/seed";
import { readTopicMap } from "@/curriculum/topic-map";
import { readQuestionFile } from "@/questions/import";
import { questionSheet } from "@/questions/review-sheet";
import { readWrittenFile, writtenFiles } from "@/questions/import-written";
import { writtenSheet } from "@/questions/written-sheet";
import { generateQuestion, TEMPLATES, type TemplateKey } from "@/practice/templates";
import { seededRng } from "@/practice/numbers";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";

const OUT = process.argv[2] ?? "docs/review/word";

const SUBJECTS: { file: string; title: string; folders: string[] }[] = [
  { file: "01-mathematics", title: "Mathematics, Grades 1-7", folders: [] },
  { file: "02-english-home-language", title: "English Home Language", folders: ["enghl"] },
  { file: "03-english-fal", title: "English First Additional Language", folders: ["engfal"] },
  { file: "04-afrikaans-huistaal", title: "Afrikaans Huistaal", folders: ["afrhl"] },
  {
    file: "05-afrikaans-eerste-addisionele-taal",
    title: "Afrikaans Eerste Addisionele Taal",
    folders: ["afrfal"],
  },
  {
    file: "06-natural-sciences-and-technology",
    title: "Natural Sciences and Technology (Grades 4-6), Natural Sciences (Grade 7)",
    folders: ["nst", "ns"],
  },
  { file: "07-technology", title: "Technology, Grade 7", folders: ["tech"] },
  { file: "08-geography", title: "Social Sciences: Geography", folders: ["ssg"] },
  { file: "09-history", title: "Social Sciences: History", folders: ["ssh"] },
  {
    file: "10-life-skills-and-life-orientation",
    title: "Life Skills (Grades 4-6) and Life Orientation (Grade 7)",
    folders: ["ls", "lo"],
  },
  { file: "11-ems", title: "Economic and Management Sciences, Grade 7", folders: ["ems"] },
  {
    file: "12-creative-arts",
    title: "Creative Arts theory, Grade 7 (Dance, Drama, Music, Visual Arts)",
    folders: ["cadance", "cadrama", "camusic", "cavisual"],
  },
];

type ObjInfo = { text: string; page: number; topic: string; term: number; doc: string };

async function objectives() {
  const map = new Map<string, ObjInfo>();
  for (const path of TOPIC_MAPS) {
    const tm = await readTopicMap(path);
    const doc = `${tm.source.main_document_title} (${tm.source.main_document_version})`;
    const topics = new Map(tm.topics.map((t) => [t.code, t]));
    for (const o of tm.objectives) {
      const t = topics.get(o.topicCode);
      map.set(o.code, {
        text: o.text,
        page: o.page,
        topic: t?.title ?? o.topicCode,
        term: t?.term ?? 0,
        doc,
      });
    }
  }
  return map;
}

const MARK = "**Teacher's mark:** ☐ OK ☐ Change ☐ Discuss. Notes: ______________________________";

const intro = () => [
  "**Practice questions for teacher review. Status: draft** (written by Claude from the curriculum objectives, not yet checked by a teacher).",
  "",
  "How to review: for each question, tick **OK**, **Change** (write what to change) or **Discuss**. Please check that the answer is right, the question fits the objective and the grade, the wording is clear for a child of that age, and the hint and explanation help. Under each objective is its wording as copied from the curriculum document, with the page.",
  "",
  "A *mix-up* is the short note a parent sees when the child picks a tempting wrong answer.",
  "",
];

function objectiveBlock(code: string, info: ObjInfo | undefined) {
  if (!info) return [`*Objective wording not found in the topic maps (${code}).*`, ""];
  return [
    `**Term ${info.term}, ${info.topic}.** ${info.doc}, page ${info.page}.`,
    "",
    `> ${info.text.replace(/\n+/g, " ")}`,
    "",
  ];
}

/** A grade's review sheet, one heading level down, with objective wording and mark lines. */
function gradeSection(sheet: string, objs: Map<string, ObjInfo>, label: string) {
  const out: string[] = [];
  for (const line of sheet.split("\n")) {
    if (line.startsWith("# ")) {
      out.push(`# ${label}`);
      continue;
    }
    if (line.startsWith("Made from `")) continue;
    if (line.startsWith("**Status: draft.**")) continue;
    if (/^#{2,} /.test(line)) {
      out.push("#" + line);
      const m = line.match(/^## ([A-Z0-9-]+)\s*$/);
      if (m) out.push("", ...objectiveBlock(m[1], objs.get(m[1])));
      if (/^### .+-[QW]\d+:/.test(line)) out.push("", MARK);
      continue;
    }
    out.push(line.replace(/see the curriculum pages for each code\./, "under each objective."));
  }
  return out;
}

/** Classroom-only rows: add the objective wording to the code. */
function classroomRows(lines: string[], objs: Map<string, ObjInfo>) {
  return lines.map((l) => {
    const m = l.match(/^\| ([A-Z0-9-]+-T\d[-0-9]*) \| (.*) \|$/);
    if (!m) return l;
    const o = objs.get(m[1]);
    return o ? `| ${m[1]}: ${o.text.replace(/\n+/g, " ").replace(/\|/g, "\\|")} | ${m[2]} |` : l;
  });
}

function mathsDocument(objs: Map<string, ObjInfo>) {
  const out = intro();
  out.push(
    "Maths questions are made by the app's code, which also works out every answer, so there is no fixed list of questions. For each objective this shows the kind of question used, its settings (number ranges, chosen by us where the plan gives none: marked NOT FROM ATP), and three examples with their answers in English and Afrikaans. Please check that the kind of question and the ranges fit the objective, and the wording.",
    "",
  );
  for (let g = 1; g <= 7; g++) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const file = require(`../../data/curriculum/grade${g}_maths_question_templates.json`) as {
      questions: {
        objectiveCode: string;
        templateKey: string;
        params: unknown;
        basis?: string;
      }[];
      activities: { objectiveCode: string; why: string }[];
      later: { objectiveCode: string; why: string }[];
    };
    out.push(`# Grade ${g}`, "");
    const byObj = new Map<string, typeof file.questions>();
    for (const q of file.questions) {
      byObj.set(q.objectiveCode, [...(byObj.get(q.objectiveCode) ?? []), q]);
    }
    for (const [code, links] of byObj) {
      out.push(`## ${code}`, "", ...objectiveBlock(code, objs.get(code)));
      for (const link of links) {
        const t = TEMPLATES[link.templateKey as TemplateKey];
        out.push(
          `### Question kind: ${link.templateKey}`,
          "",
          MARK,
          "",
          `${t?.description ?? ""}`,
          "",
          `Settings: \`${JSON.stringify(link.params)}\``,
          "",
          "| Example | English | Afrikaans | Answer |",
          "| --- | --- | --- | --- |",
        );
        for (const seed of [1, 2, 3]) {
          try {
            const e = generateQuestion(link.templateKey, link.params, seededRng(seed * 97 + g), en);
            const a = generateQuestion(link.templateKey, link.params, seededRng(seed * 97 + g), af);
            const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
            const choices = (q: typeof e) =>
              q.type === "multiple_choice" ? ` (choices: ${q.choices.join("; ")})` : "";
            out.push(
              `| ${seed} | ${cell(e.prompt + choices(e))} | ${cell(a.prompt + choices(a))} | ${cell(String(e.answer))} |`,
            );
          } catch (err) {
            out.push(`| ${seed} | (could not make an example: ${String(err).slice(0, 80)}) | | |`);
          }
        }
        out.push("");
      }
    }
    const rest = (title: string, rows: { objectiveCode: string; why: string }[]) => {
      if (!rows.length) return;
      out.push(`## ${title}`, "", "| Objective | Why |", "| --- | --- |");
      for (const r of rows) {
        const o = objs.get(r.objectiveCode);
        const text = o ? `: ${o.text.replace(/\n+/g, " ").replace(/\|/g, "\\|")}` : "";
        out.push(`| ${r.objectiveCode}${text} | ${r.why.replace(/\|/g, "\\|")} |`);
      }
      out.push("");
    };
    rest(`Grade ${g}: done with a parent, not marked by the app`, file.activities);
    rest(`Grade ${g}: question kind still to build`, file.later);
  }
  return out;
}

async function main() {
  const objs = await objectives();
  const sheets = questionFiles().map((source) => ({ source, file: readQuestionFile(source) }));
  mkdirSync(OUT, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "review-word-"));
  const reference = join(work, "reference.docx");
  execFileSync("pandoc", ["-o", reference, "--print-default-data-file", "reference.docx"]);

  for (const s of SUBJECTS) {
    let md: string[];
    if (!s.folders.length) {
      md = mathsDocument(objs);
    } else {
      md = intro();
      for (const folder of s.folders) {
        for (const { source, file } of sheets.filter((x) => x.source.split("/")[2] === folder)) {
          const label = `${s.title.split(",")[0].split(" (")[0]}: Grade ${file.grade}`;
          md.push(...classroomRows(gradeSection(questionSheet(file, source), objs, label), objs));
          md.push("");
        }
        // Written answers for practice tests (Stage 46), after the tap questions.
        for (const source of writtenFiles().filter((x) => x.split("/")[2] === folder)) {
          const { file, passages } = readWrittenFile(source);
          const label = `${s.title.split(",")[0].split(" (")[0]}: Grade ${file.grade}, written answers for practice tests`;
          md.push(...gradeSection(writtenSheet(file, source, passages), objs, label), "");
        }
      }
    }
    const mdPath = join(work, `${s.file}.md`);
    writeFileSync(mdPath, md.join("\n"));
    const out = join(OUT, `${s.file}.docx`);
    execFileSync("pandoc", [
      mdPath,
      "-f",
      "markdown-smart",
      "-o",
      out,
      "--toc",
      "--toc-depth=1",
      `--reference-doc=${reference}`,
      "--metadata",
      `title=${s.title}`,
    ]);
    console.log(`Wrote ${out}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
