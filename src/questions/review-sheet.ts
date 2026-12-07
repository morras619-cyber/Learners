/**
 * A readable sheet of one question file (Stage 25a): every question in both languages (a
 * language subject: its own language only), its
 * answer and the mix-up each tempting wrong answer may show, so anyone can check the content
 * without opening the app. Written by `npm run review:questions`; a test checks it is current.
 */
import { answerInWords, GAP, type QuestionDef, type QuestionFile } from "./formats";
import { isPictureWord, pictureName, PICTURES } from "./pictures";

/** A picture-word as the reviewer sees it: the emoji and its name in that language. */
const pic = (w: string, lang: "en" | "af" = "en") =>
  isPictureWord(w) ? `${PICTURES[w]} ${pictureName(w, lang) ?? w}` : w;

const FORMAT_NAMES: Record<QuestionDef["format"], string> = {
  choose_one: "Choose one",
  choose_all: "Choose all that apply",
  best_explanation: "Best explanation",
  order: "Put in order",
  match: "Match",
  word_bank: "Word bank",
  true_false: "True or false",
  spell: "Spell it",
  build_word: "Make the word (letter tiles)",
};

/** Keep table cells on one line and their pipes literal. */
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function sheetPath(file: { subject: string; grade: number }) {
  return `docs/review/questions/${file.subject.toLowerCase()}-grade${file.grade}.md`;
}

export function questionSheet(file: QuestionFile, source: string): string {
  const out: string[] = [];
  const objectives = [...new Set(file.questions.map((q) => q.objective))];
  out.push(
    `# ${file.subject} Grade ${file.grade}: practice questions`,
    "",
    `Made from \`${source}\` by \`npm run review:questions\`. Do not edit this sheet: change the file and run the command again.`,
    "",
    "**Status: draft.** Written by Claude from the objectives, not yet checked by a teacher. The app shows these with the Prototype banner, and hides them in production unless drafts are allowed.",
    "",
    `${file.questions.length} questions on ${objectives.length} objectives (${file.curriculumVersion}). Objective wording, source document and page: see the curriculum pages for each code.`,
    "",
  );
  if (file.note) out.push(`Note: ${file.note}`, "");

  const passages = Object.entries(file.passages);
  /**
   * A passage as a quote, paragraphs kept apart and lines kept as lines (a hard break, "\" at
   * the end), so a reviewer sees a poem's lines and a table's rows as the child does.
   */
  const lines = (paragraph: string) =>
    paragraph
      .split("\n")
      .map((l, i, all) => `> ${cell(l.trim())}${i < all.length - 1 ? "\\" : ""}`);
  const quote = (text: string) =>
    text.split(/\n\s*\n/).flatMap((x, n) => (n ? [">", ...lines(x)] : lines(x)));
  if (passages.length) {
    out.push("## Reading passages", "", "Written for this app, not copied from a book.", "");
    for (const [id, p] of passages) {
      out.push(`### Passage ${id}`, "");
      if (file.language !== "af") out.push(`**${p.en.title}**`, "", ...quote(p.en.text), "");
      if (file.language !== "en") out.push(`**${p.af.title}**`, "", ...quote(p.af.text), "");
    }
  }

  const labels = {
    en: { true: "True", false: "False" },
    af: { true: "Waar", false: "Onwaar" },
  };
  for (const objective of objectives) {
    out.push(`## ${objective}`, "");
    for (const q of file.questions.filter((x) => x.objective === objective)) {
      out.push(`### ${q.id}: ${FORMAT_NAMES[q.format]}`, "");
      // A language subject is written in its own language only: one column.
      const one = file.language;
      out.push(
        one ? `| | ${one === "en" ? "English" : "Afrikaans"} |` : "| | English | Afrikaans |",
        one ? "| --- | --- |" : "| --- | --- | --- |",
      );
      const row = (label: string, en: string, af: string) =>
        out.push(
          one
            ? `| ${label} | ${cell(one === "en" ? en : af)} |`
            : `| ${label} | ${cell(en)} | ${cell(af)} |`,
        );
      if (q.passage) row("Passage", q.passage, q.passage);
      row("Question", q.en.prompt, q.af.prompt);
      if (q.picture) row("Picture", pic(q.picture), pic(q.picture, one ?? "af"));
      for (const key of Object.keys(q.en.options ?? {})) {
        const mark =
          q.format === "order"
            ? ` (place ${(q.answer as string[]).indexOf(key) + 1})`
            : q.format === "match"
              ? ""
              : [q.answer].flat().includes(key)
                ? " ✔"
                : "";
        const w = q.pictures?.[key];
        const shown = (text: string) => (w && isPictureWord(w) ? `${PICTURES[w]} ${text}` : text);
        const label = q.format === "build_word" ? `Tile ${key}` : `Option ${key}${mark}`;
        row(label, shown(q.en.options![key]), shown(q.af.options![key]));
      }
      for (const key of Object.keys(q.en.targets ?? {})) {
        row(`Partner ${key}`, q.en.targets![key], q.af.targets![key]);
      }
      row("Answer", answerInWords(q, "en", labels.en), answerInWords(q, "af", labels.af));
      if (q.accept?.length) row("Also accepted", q.accept.join(", "), q.accept.join(", "));
      row("Hint", q.en.hint, q.af.hint);
      row("Why (after answering)", q.en.why, q.af.why);
      for (const [key, code] of Object.entries(q.mixUps ?? {})) {
        const text = file.mixUps[code];
        row(`Mix-up if ${key}: ${code}`, text.en, text.af);
      }
      if (q.format === "word_bank") out.push("", `The gap is shown as \`${GAP}\`.`);
      if (q.showWords === false) out.push("", "The child sees the pictures without their words.");
      if (q.format === "spell")
        out.push("", `Letter keyboard: ${q.wordLanguage === "af" ? "Afrikaans" : "English"}.`);
      out.push("");
    }
  }
  if (file.classroomOnly.length) {
    out.push("## Classroom only (no questions)", "", "| Objective | Why |", "| --- | --- |");
    for (const c of file.classroomOnly) out.push(`| ${c.objective} | ${cell(c.why)} |`);
    out.push("");
  }
  return out.join("\n");
}
