/**
 * Writes every Afrikaans text an app user can see into reading sheets, with its place, the English
 * beside it where there is a pair, who reads it and whether its file is locked. For the readers of
 * docs/standards/afrikaans-language-standard.md. It only reads the project; it changes nothing.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/afrikaans-sheets.ts <folder outside the project>
 *
 * In the folder:
 *   <area>-<nn>.md    sheets of about 12 000 Afrikaans words (at most 18 000), one reading batch each
 *   index.md          every sheet and batch with its size, and every file with its lock
 *   strings.jsonl     the same texts for a script
 *   Z-not-shown.md    Afrikaans that the code only compares or searches with (it reads the wording!)
 *   Z-same.md         texts whose Afrikaans is the same as the English
 *   Z-unsure.md       texts with no known language, to account for what was left out
 *
 * How a text is found: afrikaans-strings.ts. Afrikaans is what its name says ("af", "AF", -af.ts), or
 * else what its words say, counted against all texts whose name does say it.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import ExcelJS from "exceljs";
import { MANIFEST_PATH } from "@/simulation/frozen/manifest";
import { seedSourceFiles } from "../db/content-fingerprint";
import { fileLang, stringsIn, type Found, type Lang } from "./afrikaans-strings";

const BATCH_WORDS = 12_000;

/** Files that say the same as another file; a test fails when they differ. */
const PAIRED: Record<string, string> = {
  "mobile/parentWords.cjs":
    "progress-words, overview-words, filter-words, period-words, page-words, src/i18n/parent/af.ts",
  "mobile/planWords.cjs": "src/i18n/af.ts, calendar-plan.ts, exam-centre.ts, practice-exam.ts",
  "mobile/challengeWords.cjs": "`activity` in src/i18n/af.ts",
  "mobile/restingWords.cjs": "`resting` in src/i18n/child-progress.ts",
  "mobile/pinWords.cjs": "src/i18n/pin-words.ts",
  "mobile/readWords.cjs": "src/i18n/read-to-me.ts",
  "mobile/parentSample.cjs": "the lines of src/i18n/parent/evidence.ts",
  "mobile/tutorFlow.cjs": "src/i18n/journey-af.ts, af.ts `help`, help-end.ts",
  "src/teaching/scene-library.json":
    "GENERATED from docs/specs/master-teaching-library by scripts/teaching/build-scene-library.cjs",
};
/** Passages and questions copied from data/questions for the phone: matched by their exact text. */
const COPIED =
  /^mobile\/((story|drama|information|poetry|newspaper|diary|instructions)[A-Za-z-]*|bmr\w+|storyIllustrationRegistry|lessonFixture|pizzaShopPreviewPayload)\.json$/;

/** What a lock means for the person who wants to change a word; printed in index.md. */
const ABOUT_LOCKS = `## Locks

**FREE** Edit, then run the tests that quote the sentence.

**CONTENT** Part of the content fingerprint (\`scripts/db/content-fingerprint.ts\`). Any edit makes a new content version, which the founder must approve before it goes to a hosted database. Batch these edits. Never change \`deploy/database-approval.json\` yourself.

**PAIRED** The same words stand in another file (named in the table). Change both; a test compares them.

**FROZEN** Listed in \`${MANIFEST_PATH}\`. Do not edit.

- What breaks: \`src/simulation/frozen/frozen.test.ts\` compares the SHA-256 of every listed file, so one changed letter fails it. An existing manifest is never re-recorded.
- Who reads these words: children, on the website and the phone (\`af.ts\`, \`maths-af.ts\`, \`dx-af.ts\`), and parents in a few places. They are the live app words, not only test material.
- Does the simulation depend on them? As far as reading the code shows, only on the file hash. The simulated learner reads the questions in English (\`src/simulation/learner/reader.ts\`); the Afrikaans is in the list because \`src/i18n/index.ts\` loads both languages. This was not proved by a run.
- Smallest honest route, for a few lines: leave the file as it is and lay the better words over it when the app starts, as \`src/i18n/kabv-terms.ts\` already does. The frozen file and the content version stay as they were. Rounds already started keep the old words, so code that recognises a sentence must know both. Say in the report that this was done.
- Honest route for a full language pass: one new frozen version (v2.4) with its own manifest, on a founder decision, after a test that only the Afrikaans word files differ and that the results are identical. Versions v2.1 and v2.3 were wording-only versions of this kind. It also makes a new content version.

## Before you change a question, passage or lesson

- \`data/questions/marking-lock.json\` and \`src/questions/memo-lock.json\` hold the marking. An edit must leave both unchanged. Otherwise the question retires and a new one replaces it.
- \`src/practice/subjects\` links a lesson to the exact printed words of a question (\`printOf\`). Changed words or options take the lesson away until the pair is read again.
- In a lesson file, a text that is a key is the exact words of a question. It is marked "matching" and is not in the sheets.
- The phone finds stories, poems and instructions by their exact text and hash (\`mobile/*.json\`, sheet B2). Change the source in \`data/questions\` first, then make the copy again. Never edit B2 alone.
- Read-aloud clips are found by the exact text. A changed sentence has no clip until one is made.
- \`src/learning/journeys/d-equivalence.fixture.json\` pins the exact words of three number journeys.
- \`src/evidence/about-the-person.test.ts\`: a changed mix-up label must be read again, because parents see it.
- \`Z-not-shown.md\` lists Afrikaans that code searches for. If a prompt changes, check that its words there still match.
- Tests and \`e2e/\` quote Afrikaans sentences. Update them with the edit.

Language standard: \`docs/standards/afrikaans-language-standard.md\`.
`;

type Area = { name: string; who: string; files: RegExp };
/** The words of the Pizza Shop game are built into the game from here. */
const PIZZA = ["scripts/pizza-preview", "scripts/pizza-curriculum"];
/** The first area that fits a file is its area. Folders are added as they come. */
const AREAS: Area[] = [
  { name: "B2-phone-copies", who: "child (copies of data/questions)", files: COPIED },
  {
    name: "F-official-wording",
    who: "parent and child; never reworded, only checked against the printed plan",
    files: /\.xlsx$/,
  },
  { name: "Z-not-shown", who: "nobody", files: /^src\/practice\/words\/kinds|corrections\.ts$/ },
  {
    name: "A-parent",
    who: "parent",
    files:
      /^src\/(i18n\/(parent\/|invitations\/|homework-parent|topic-names-for-parents)|app\/(account|login|signup|forgot-password|reset-password|consent|privacy|terms|page|layout|manifest)|notifications|legal|dashboard|components\/(parent|ParentLanguage|PreviewNotice)|learning\/(engine\/(parent-|b51\/parent)|why-wording|checkup-reasons))|^src\/lib\/(email|mail)|^mobile\/(Parent|parent|planWords)/,
  },
  {
    name: "C-maths-teaching",
    who: "child, by grade of the lesson",
    files:
      /^src\/i18n\/(how-to|maths|why|ways|begin|kind|do-it|dx|dpack|fraction-pad|board-words|kabv-terms|works|help-lessons)|^src\/(practice\/(how-to|why|own-solution|maths)|diagnosis|teaching|learning)\/|^mobile\/(teaching|sceneParts|FractionExplorer|FractionsUI|HandsOnLesson|LessonScreen|LiveLesson|OwnSolution|PracticeDesk|practiceDesk|fraction)/,
  },
  {
    name: "E-other-subject-lessons",
    who: "child, mostly Grades 4-7",
    files:
      /^src\/practice\/(subjects\/|words\/(lessons-(society|science|life|ems|arts|ideas|sub|more)|second-(science|sub)|ideas))|^src\/components\/kids\/SubjectPics/,
  },
  {
    name: "D-language-lessons",
    who: "child, by grade of the lesson",
    files: /^src\/practice\/words\//,
  },
  {
    name: "F-curriculum-and-journeys",
    who: "parent and child",
    files: /^data\/(?!questions)/,
  },
  { name: "B-child", who: "child, all grades", files: /^(src|mobile|scripts)\// },
];
const areaOf = (file: string): Area => {
  const q = /^data\/questions\/(\w+)\/grade(\d)/.exec(file);
  if (q) return { name: `G-${q[1]}-g${q[2]}`, who: `child, Grade ${q[2]}`, files: /./ };
  return AREAS.find((a) => a.files.test(file))!;
};

/** Never shown: tests, the founder's own pages, made-up learners, generated code, sealed sets. */
const LEFT_OUT =
  /\.test\.|\.d\.ts$|\/tests?\/|^src\/(app\/(admin|api\/admin)|simulation|generated)\/|^data\/(simulation|review|approval)\/|lock\.json$|package\.json|test-kit|review-sheet|fixture\.json$|fixtures\/|kabv-word-list|^data\/curriculum\/(difficulties|skill-map|teaching|profiles|learning-skills|pizza|caps-atp)|version-registry|\/eas\.json|manifest\.json$/;

type Text = Found & { file: string; af: string; en: string | null; sheet: string };

const WORD = /[\p{L}'’]+(?:-[\p{L}]+)*/gu;
const wordsOf = (s: string) => s.toLowerCase().replaceAll("’", "'").match(WORD) ?? [];

/** Says which language a text is in, from how often its words stand in texts that are known. */
class Guess {
  private seen = { en: new Map<string, number>(), af: new Map<string, number>() };
  private total = { en: 1, af: 1 };
  learn(lang: Lang, text: string) {
    for (const w of wordsOf(text)) {
      this.seen[lang].set(w, (this.seen[lang].get(w) ?? 0) + 1);
      this.total[lang]++;
    }
  }
  /** Above 0: more like Afrikaans. Below 0: more like English. */
  score(text: string): number {
    const part = (w: string, l: Lang) => ((this.seen[l].get(w) ?? 0) + 0.2) / this.total[l];
    return wordsOf(text).reduce((sum, w) => {
      if (!this.seen.en.has(w) && !this.seen.af.has(w)) return sum;
      return sum + Math.max(-4, Math.min(4, Math.log(part(w, "af") / part(w, "en"))));
    }, 0);
  }
}

/** The names and wording of the school plans, out of the workbooks the app imports. */
async function workbook(file: string): Promise<Found[]> {
  const book = new ExcelJS.Workbook();
  await book.xlsx.readFile(file);
  const out: Found[] = [];
  const names = file.includes("_afrikaans_names");
  for (const name of ["Subject", "Topics", "Objectives"]) {
    const sheet = book.getWorksheet(name);
    const head = ((sheet?.getRow(1).values ?? []) as unknown[]).map(String);
    const column = (re: RegExp) => head.findIndex((h) => re.test(h));
    const [afs, en] = names
      ? [[column(/^Official name/), column(/^Official sub/), column(/^Official wording/)], 2]
      : [[column(/^Topic \(as/), column(/^Concept/), column(/^Objective \(word/)], 0];
    sheet?.eachRow((row, line) => {
      if (line === 1) return;
      const code = row.getCell(1).text;
      for (const c of afs.filter((c) => c > 0)) {
        const text = row.getCell(c).text.trim();
        if (!text) continue;
        const key = `${name}[${code}].${c}`;
        const basis = { key, beside: [], line, marked: false, matching: false };
        out.push({ ...basis, path: `${name}[${code}]`, lang: "af", text });
        if (en) out.push({ ...basis, path: key, lang: "en", text: row.getCell(en).text.trim() });
      }
    });
  }
  return out;
}

const flat = (s: string) => s.trim().replace(/\n/g, " ⏎ ");
const count = (texts: { af: string }[]) => texts.reduce((n, t) => n + wordsOf(t.af).length, 0);

async function main() {
  const folder = resolve(process.argv[2] ?? "");
  const root = process.cwd();
  if (!process.argv[2] || (folder + sep).startsWith(root + sep))
    throw new Error("Give a folder outside the project.");
  mkdirSync(folder, { recursive: true });

  const files = execFileSync("git", ["ls-files", "src", "mobile", "data", ...PIZZA], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((f) => /\.(tsx?|[cm]?js|json)$/.test(f) || /^data\/curriculum\/[^/]+\.xlsx$/.test(f))
    .filter((f) => !LEFT_OUT.test(f));

  const found = new Map<string, Found[]>();
  for (const f of files)
    found.set(
      f,
      f.endsWith(".xlsx")
        ? /afrikaans/.test(f)
          ? await workbook(f)
          : []
        : stringsIn(f, readFileSync(f, "utf8")),
    );

  // What the names say first; then the rest by its words.
  const guess = new Guess();
  for (const list of found.values())
    for (const t of list) if (t.lang && !t.matching) guess.learn(t.lang, t.text);
  const isAf = (t: Found) =>
    t.lang ? t.lang === "af" : guess.score(t.text) > (t.text.trim().includes(" ") ? 2 : 3);
  /** Style names, language codes and the codes of pictures and kinds are not words to read. */
  const notWords = (f: string, t: Found) =>
    /@class|[cC]lassName|@(style|href|id|key|lang)\b/.test(t.path) ||
    /^(af|en)(-ZA)?$/.test(t.text) ||
    (f.startsWith("data/questions/") &&
      !t.lang &&
      /(^|[.\]])(language|wordLanguage|format|picture|pictures|key|subject|scene)(?=[.[]|$)/.test(
        t.path,
      )) ||
    (/^data\/questions\/eng/.test(f) && !t.lang && !t.text.includes(" "));

  const partnerFile = (f: string) =>
    fileLang(f) === "af" ? f.replace(/(^|[-/_])af(\.[a-z]+)$/, "$1en$2") : f;
  const english = new Map<string, Map<string, string>>();
  for (const [f, list] of found)
    english.set(f, new Map(list.filter((t) => !isAf(t)).map((t) => [t.key, t.text])));

  const texts: Text[] = [];
  const same: string[] = [];
  const unsure: string[] = [];
  for (const [file, list] of found) {
    const en = english.get(partnerFile(file)) ?? english.get(file)!;
    for (const t of list) {
      if (notWords(file, t)) continue;
      if (!isAf(t)) {
        // Sentences that look like neither language, or have no name to say it.
        const s = guess.score(t.text);
        if (!t.lang && s > -2 && /\p{L}{3}.*\s.*\p{L}{3}/u.test(t.text))
          unsure.push(`${file}:${t.line} (${s.toFixed(1)}) ${flat(t.text).slice(0, 160)}`);
        continue;
      }
      const beside = [t.key, ...(t.lang && en.has(t.key) ? [] : t.beside)];
      const pair = beside.map((k) => en.get(k)).find((x) => x !== undefined) ?? null;
      if (pair === t.text) {
        const word = /\p{L}{3}/u.test(t.text) && !/^[a-z0-9_\-./:#]+$/.test(t.text);
        if (word) same.push(`${file}:${t.line} ${t.path} | ${flat(t.text).slice(0, 200)}`);
        if (!word || t.text.length < 4) continue;
      }
      // Codes and style names under an Afrikaans name are not words.
      if (/^[a-z0-9]+([_\-./:#][a-z0-9]+)+$|^[A-Z0-9_\-.]+$/.test(t.text) && !t.marked) continue;
      const sheet = t.matching ? "Z-not-shown" : areaOf(file).name;
      texts.push({ ...t, file, af: t.text, en: pair, sheet });
    }
  }

  const frozen = JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as { files: object };
  const content = new Set(await seedSourceFiles(root));
  const lockOf = (f: string) =>
    [
      f in frozen.files && "FROZEN",
      (content.has(f) || f.startsWith("data/")) && "CONTENT",
      (f in PAIRED || COPIED.test(f)) && "PAIRED",
    ]
      .filter(Boolean)
      .join("+") || "FREE";

  const row = (t: Text) =>
    `L${t.line} ${t.path}${t.marked ? " [M]" : ""} | ${flat(t.af)}` +
    (t.en === null ? "" : ` || ${flat(t.en)}`);
  const header = (f: string) =>
    `\n## ${f} [${lockOf(f)}] reader: ${areaOf(f).who}${PAIRED[f] ? `; the same as ${PAIRED[f]}` : ""}\n`;

  const index: string[] = [];
  const batches: string[] = [];
  const sheets = [...new Set(texts.map((t) => t.sheet))].sort();
  let part: { name: string; words: number }[] = [];
  const close = () => {
    if (part.length)
      batches.push(
        `| ${batches.length + 1} | ${part.map((p) => p.name).join(", ")} | ${part.reduce((n, p) => n + p.words, 0)} |`,
      );
    part = [];
  };
  for (const sheet of sheets) {
    const mine = texts.filter((t) => t.sheet === sheet);
    const parts: Text[][] = [[]];
    const total = count(mine);
    const most = total / Math.max(1, Math.round(total / BATCH_WORDS));
    let words = 0;
    for (const t of mine) {
      const n = wordsOf(t.af).length;
      if (words + n / 2 > most && sheet !== "Z-not-shown") {
        parts.push([]);
        words = 0;
      }
      words += n;
      parts.at(-1)!.push(t);
    }
    parts.forEach((p, i) => {
      const name = sheet.startsWith("Z")
        ? `${sheet}.md`
        : `${sheet}-${String(i + 1).padStart(2, "0")}.md`;
      let file = "";
      const lines = p.map((t) => {
        const top = t.file === file ? "" : header(t.file);
        file = t.file;
        return top + row(t);
      });
      writeFileSync(join(folder, name), `# ${name}\n${lines.join("\n")}\n`);
      // Copies follow their question, and the official wording is not ours to change.
      if (/^(Z|B2|F-official)/.test(sheet)) return;
      const size = count(p);
      if (
        part.length &&
        (part[0].name[0] !== name[0] ||
          part.reduce((s, q) => s + q.words, size) > BATCH_WORDS * 1.2)
      )
        close();
      part.push({ name, words: size });
    });
    index.push(`| ${sheet} | ${parts.length} | ${mine.length} | ${count(mine)} |`);
  }
  close();

  const locks = [...new Set(texts.map((t) => t.file))].sort().map((f) => {
    const mine = texts.filter((t) => t.file === f);
    return `| ${f} | ${lockOf(f)} | ${mine[0].sheet} | ${mine.length} | ${count(mine)} |${PAIRED[f] ? ` ${PAIRED[f]}` : ""}`;
  });
  writeFileSync(
    join(folder, "index.md"),
    [
      "# Afrikaans reading sheets",
      "",
      "A row is `L<line> <path> [M] | Afrikaans || English`. `[M]`: an answer, option or another thing the marker compares; do not edit it. `{...}` is filled in when the app runs, `{a|b}` is one of these. In lessons written as Afrikaans in their own right, the English is the matching step, not a translation.",
      "",
      "| Sheet | Parts | Texts | Afrikaans words |",
      "| --- | --- | --- | --- |",
      ...index,
      "",
      "## Reading batches",
      "",
      "| Batch | Sheets | Words |",
      "| --- | --- | --- |",
      ...batches,
      "",
      ABOUT_LOCKS,
      "## Files",
      "",
      "| File | Lock | Sheet | Texts | Words |",
      "| --- | --- | --- | --- | --- |",
      ...locks,
      "",
    ].join("\n"),
  );
  writeFileSync(join(folder, "Z-same.md"), same.join("\n") + "\n");
  writeFileSync(join(folder, "Z-unsure.md"), unsure.join("\n") + "\n");
  writeFileSync(
    join(folder, "strings.jsonl"),
    texts
      .map(({ file, line, path, af, en, marked, sheet }) =>
        JSON.stringify({ file, line, path, af, en, marked, sheet, lock: lockOf(file) }),
      )
      .join("\n") + "\n",
  );
  console.log([...index, "", ...batches.slice(0, 200)].join("\n"));
  console.log(`same as the English: ${same.length}; unsure: ${unsure.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
