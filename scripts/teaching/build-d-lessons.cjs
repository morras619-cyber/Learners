#!/usr/bin/env node
/**
 * Builds the lessons of the demonstration journey files (all DRAFT): D2 below, then D3
 * (data/journeys/grade7-operations.json) and D1 (data/journeys/grade2-place-value.json), see
 * buildD3 and buildD1. Each lesson is built as English and Afrikaans rows, then written into the
 * journey file as screens (both languages on one screen; src/learning/journeys/schema.ts),
 * keeping the file's own description of each lesson (representation, strategy). D2,
 * data/journeys/grade6-decimals.json:
 *
 *   lesson A (hundredths grid, MIF3 D2 draft)           -> DEC6-COMPARE explanation 1
 *   lesson B (write as hundredths, compare like whole    -> DEC6-COMPARE explanation 2
 *             numbers; written HERE, see LESSON_B)          (the genuinely different way)
 *   lesson C (tenths and hundredths, MIF3 D2 draft)     -> DEC6-TENTHS explanation 1
 *
 * Why B is not the MIF3 number-line lesson: the app has no decimal number-line picture, and the
 * practice pictures are frozen, so the draft's lesson B would show no line at all and be A's
 * bars again. LATER GRAPHICS ITEM: a decimal number line (to scale, with a magnified tenth),
 * then the MIF3 lesson B can replace this one. B here is a different STRATEGY with pictures the
 * app has: make both numbers two places long, read them as hundredths, compare those whole
 * numbers in a place-value chart. Written by Claude, not teacher-reviewed; Afrikaans AI-checked.
 *
 * D2 has no "general" lesson (only D3 does); A and B target no single mix-up.
 *
 * ISOLATION (MTL boundary): only the "show" and "together" frames are copied, as plain text and
 * pictures. Never a "try" frame, a later or transfer task, or an answer key for a question the
 * child will meet later. The app never reads the library; it reads only the rows written here.
 * A few frames are reworded (WORDS) where the library speaks of tapping or cutting, which a
 * lesson screen of the app cannot show.
 *
 * Pictures: grid -> hundredGrid (coloured a column at a time); two grids or "a versus b" ->
 * decimalBars (the app's bars picture, the same whole for both); B -> placeValue.
 *
 *   node scripts/teaching/build-d-lessons.cjs          write the lesson rows (all three files)
 *   node scripts/teaching/build-d-lessons.cjs --check  fail if a file is out of date
 */
const { execFileSync } = require("node:child_process");
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..", "..");
const lib = join(root, "docs", "specs", "master-teaching-library", "mif3");
const { lessons, REVISION } = require(join(lib, "d2-decimals.cjs"));
const FILE = join(root, "data", "journeys", "grade6-decimals.json");

/** A value in hundredths with the decimal comma (0,25; 0,5; 1). */
function dec(h) {
  if (h % 100 === 0) return String(h / 100);
  const part = String(h % 100).padStart(2, "0");
  return `${Math.floor(h / 100)},${h % 10 === 0 ? part[0] : part}`;
}

/** The app's lesson picture for a library picture, or undefined (no picture in the app yet). */
function picture(show) {
  if (!show) return undefined;
  switch (show.kind) {
    case "grid":
      return { kind: "hundredGrid", coloured: show.h, byColumn: true };
    case "grids":
    case "vs":
      return {
        kind: "decimalBars",
        bars: [show.a, show.b].map((x) => ({ h: x.h, label: dec(x.h) })),
      };
    default:
      return undefined; // dline, dnum, number: text only
  }
}

/** One lesson screen from a "show" or "together" frame, in one language. */
/** Frames reworded for a lesson screen (nothing to tap; the grid is not cut). */
const WORDS = {
  "LESSON-DEC-001-A/shade-4": {
    en: "Look: 0,4 is shaded. That is 4 tenths.",
    af: "Kyk: 0,4 is ingekleur. Dit is 4 tiendes.",
  },
  "LESSON-PV-001-C/cut-10": {
    en: "The grid has 10 equal columns. Each column is one tenth of the whole.",
    af: "Die rooster het 10 gelyke kolomme. Elke kolom is een tiende van die hele.",
  },
  "LESSON-PV-001-C/cut-100": {
    en: "Each column has 10 small squares. Each small square is one hundredth.",
    af: "Elke kolom het 10 klein blokkies. Elke klein blokkie is een honderdste.",
  },
  "LESSON-PV-001-C/shade-6": {
    en: "Look: 6 tenths are shaded. That is 60 hundredths.",
    af: "Kyk: 6 tiendes is ingekleur. Dit is 60 honderdstes.",
  },
};

function step(scene, lang, lessonId) {
  const own = WORDS[`${lessonId}/${scene.id}`];
  const say = scene.say[lang];
  const d = scene.do;
  let text = say;
  let show = scene.show;
  if (d.kind === "shade" || d.kind === "place") {
    // Done together: the result, as the library's own "done" words say it. A lesson screen
    // cannot be tapped, so the library's "Tap ..." instruction is left out.
    const told = say
      .split(/(?<=\.)\s+/)
      .filter((x) => !/^(Tap|Tik)\b/.test(x))
      .join(" ");
    text = told ? `${told} ${d.done[lang]}` : d.done[lang];
    if (d.kind === "shade") show = { kind: "grid", h: d.target };
  } else if (d.kind === "ask") {
    // Worked together: the question and the library's own explanation of it.
    text = `${say} ${d.reveal[lang]}`;
  }
  if (own) text = own[lang];
  const visual = picture(show);
  return visual ? { text, visual } : { text };
}

function rows(lesson, skill, explanation) {
  const frames = lesson.scenes.filter((s) => s.phase === "show" || s.phase === "together");
  return ["en", "af"].map((language) => ({
    skill,
    language,
    explanation,
    steps: frames.map((s) => step(s, language, lesson.lessonId)),
  }));
}

/** Lesson B: write both as hundredths, compare like whole numbers (see the header). */
const pv = (numbers, highlightPlace) => ({
  kind: "placeValue",
  numbers,
  ...(highlightPlace === undefined ? {} : { highlightPlace }),
});
const LESSON_B = [
  [
    "Another way: make both numbers the same length, then compare them like whole numbers.",
    "Nog 'n manier: maak albei getalle ewe lank, en vergelyk hulle dan soos heelgetalle.",
  ],
  [
    "0,5 has one decimal place. Write a zero after it: 0,5 = 0,50. The value stays the same.",
    "0,5 het een desimale plek. Skryf 'n nul agter: 0,5 = 0,50. Die waarde bly dieselfde.",
  ],
  [
    "Now both have two decimal places. 0,50 is 50 hundredths. 0,25 is 25 hundredths.",
    "Nou het albei twee desimale plekke. 0,50 is 50 honderdstes. 0,25 is 25 honderdstes.",
    pv([50, 25]),
  ],
  [
    // Hundredths, never "5 tens": "tens" here would feed the tens/tenths mix-up (review B5).
    "Compare 50 and 25 like whole numbers: 50 hundredths is more than 25 hundredths. So 0,5 is bigger.",
    "Vergelyk 50 en 25 soos heelgetalle: 50 honderdstes is meer as 25 honderdstes. Dus is 0,5 groter.",
    pv([50, 25]),
  ],
  [
    "Careful: 0,25 has more digits, but it is not bigger. Make them the same length first.",
    "Pasop: 0,25 het meer syfers, maar dit is nie groter nie. Maak hulle eers ewe lank.",
  ],
  [
    "Together: 0,4 or 0,36? 0,4 = 0,40, which is 40 hundredths. 40 is more than 36, so 0,4 is bigger.",
    "Saam: 0,4 of 0,36? 0,4 = 0,40, en dit is 40 honderdstes. 40 is meer as 36, dus is 0,4 groter.",
    pv([40, 36], 1),
  ],
  [
    "Together: 0,7 or 0,72? 0,7 = 0,70, which is 70 hundredths. 72 is more than 70, so 0,72 is bigger.",
    "Saam: 0,7 of 0,72? 0,7 = 0,70, en dit is 70 honderdstes. 72 is meer as 70, dus is 0,72 groter.",
    pv([70, 72], 0),
  ],
  [
    "With ones: 3,5 or 3,48? Both have 3 ones. Then 50 hundredths and 48 hundredths: 3,5 is bigger.",
    "Met ene: 3,5 of 3,48? Albei het 3 ene. Dan 50 honderdstes en 48 honderdstes: 3,5 is groter.",
    // No picture: a chart of 50 and 48 would leave out the 3 ones (review B5).
  ],
  [
    "The rule: if the ones are the same, write both with two decimal places, then compare the hundredths like whole numbers.",
    "Die reël: as die ene dieselfde is, skryf albei met twee desimale plekke, en vergelyk dan die honderdstes soos heelgetalle.",
  ],
];

function lessonB() {
  return ["en", "af"].map((language, i) => ({
    skill: "DEC6-COMPARE",
    language,
    explanation: 2,
    steps: LESSON_B.map(([en, af, visual]) => ({
      text: i === 0 ? en : af,
      ...(visual ? { visual } : {}),
    })),
  }));
}

function build() {
  const [A, B, C] = lessons();
  // B is read only to check the library still has the three lessons (see the header).
  const ids = [A, B, C].map((l) => l.lessonId).join(",");
  if (ids !== "LESSON-DEC-001-A,LESSON-DEC-001-B,LESSON-PV-001-C")
    throw new Error(`unexpected D2 lessons: ${ids}`);
  return [...rows(A, "DEC6-COMPARE", 1), ...lessonB(), ...rows(C, "DEC6-TENTHS", 1)];
}

// ---- D3 and D1: one shared way of turning a library frame into a lesson screen -------------

/** A frame's words on a lesson screen: what the frame says, without "Tap ..." (nothing can be
 * tapped on a lesson screen), then the frame's own result (`done`) or explanation (`reveal`). */
function frameText(scene, lang) {
  const d = scene.do;
  const say = scene.say[lang];
  const told = say
    .split(/(?<=[.!?])\s+/)
    .filter((x) => !/^(Tap|Tik)\b/.test(x))
    .join(" ");
  if (d.kind === "ask") return `${say} ${d.reveal[lang]}`;
  if (d.kind === "tapDigits") return `${d.tens[lang]} ${d.ones[lang]} ${d.done[lang]}`;
  if (d.done) return told ? `${told} ${d.done[lang]}` : d.done[lang];
  return say;
}

function libraryRows(lesson, skill, explanation, opts) {
  const frames = lesson.scenes.filter((s) => s.phase === "show" || s.phase === "together");
  return ["en", "af"].map((language) => ({
    skill,
    language,
    explanation,
    steps: frames.flatMap((scene) => {
      const own = opts.words[`${lesson.lessonId}/${scene.id}`];
      const visual = opts.picture(scene, language);
      // A frame's words may be split into several short screens (a list), each with the frame's
      // picture unless a part names its own (review N4: one idea per screen for Grade 2).
      const parts = Array.isArray(own) ? own : [own ?? null];
      return parts.map((part) => {
        const text = opts.say(part ? part[language] : frameText(scene, language), language);
        const v = part && part.visual !== undefined ? part.visual : visual;
        return v ? { text, visual: v } : { text };
      });
    }),
  }));
}

/** English and Afrikaans rows -> journey lessons (one screen, both languages), keeping the
 * file's representation and strategy for each lesson. The rows must match screen for screen. */
function toScreens(rows, existing) {
  return rows
    .filter((r) => r.language === "en")
    .map((en) => {
      const af = rows.find(
        (r) => r.language === "af" && r.skill === en.skill && r.explanation === en.explanation,
      );
      if (!af || af.steps.length !== en.steps.length)
        throw new Error(`${en.skill} ${en.explanation}: English and Afrikaans screens differ`);
      const old = existing.find((l) => l.skill === en.skill && l.explanation === en.explanation);
      if (!old) throw new Error(`${en.skill} ${en.explanation}: describe this lesson in the file`);
      return {
        skill: en.skill,
        explanation: en.explanation,
        representation: old.representation,
        strategy: old.strategy,
        screens: en.steps.map((s, i) => {
          const a = af.steps[i];
          const screen = { en: s.text, af: a.text };
          if (s.visual) screen.picture = s.visual;
          if (JSON.stringify(s.visual) !== JSON.stringify(a.visual)) screen.pictureAf = a.visual;
          return screen;
        }),
      };
    });
}

function writeOrCheck(name, file, rowsNow, revision) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  const lessonsNow = toScreens(rowsNow, data.lessons);
  if (process.argv.includes("--check")) {
    // Compared as data: the file itself is laid out by Prettier.
    if (JSON.stringify(data.lessons) !== JSON.stringify(lessonsNow)) {
      console.error(`${file} is out of date: run node scripts/teaching/build-d-lessons.cjs`);
      process.exit(1);
    }
    console.log(`${name} lessons up to date (library revision ${revision}).`);
  } else {
    writeFileSync(file, JSON.stringify({ ...data, lessons: lessonsNow }, null, 2) + "\n");
    execFileSync("npx", ["prettier", "--write", file], { cwd: root, stdio: "ignore" });
    console.log(`Wrote ${lessonsNow.length} ${name} lessons (library revision ${revision}).`);
  }
}

/**
 * D3, Grade 7 calculations (WN-004 in the MIF3 D3 draft, d3-operations.cjs):
 *
 *   lesson A (a money story: packets are one amount)   -> OPS7-ORDER explanation 1
 *   lesson B (terms: split at + and −, work each term)  -> OPS7-ORDER explanation 2
 *
 * Pictures: the library's packets (R18 and 6 packets of R4) -> rows of dots, one row a packet
 * (the app's dots picture); the "total" frame (R18 and R24 make R42) has no picture, as the dots
 * cannot show the R18 (review N3). Lesson B's calculations -> the app's table picture: each
 * term in its own box on the top row, and below it the term worked out to one number once the
 * words have done so (review B4). The calculation is also written in the screen's text. Lesson G ("brackets show what
 * belongs together") and the WN-001 and WN-003 lessons are not used yet (see the data file note).
 */
// A lesson screen has no calculation picture, so every screen that talks about a calculation,
// its terms or "left to right" writes the calculation itself (review B1, B2).
const D3_WORDS = {
  "LESSON-WN-004-A/not-story": {
    en: "(18 + 6) × 4 is 18 × 4 + 6 × 4: your R18 is multiplied by 4 too. Not our story.",
    af: "(18 + 6) × 4 is 18 × 4 + 6 × 4: jou R18 word ook met 4 vermenigvuldig. Nie ons storie nie.",
  },
  "LESSON-WN-004-A/rule": {
    en: "× and ÷ make one amount, as in 18 + (6 × 4). Work them out first.",
    af: "× en ÷ maak een bedrag, soos in 18 + (6 × 4). Werk hulle eerste uit.",
  },
  "LESSON-WN-004-A/only-add": {
    en: "Only + and −, as in 26 − 8 + 5? Work left to right: 26 − 8 = 18, then 18 + 5 = 23.",
    af: "Net + en −, soos in 26 − 8 + 5? Werk van links na regs: 26 − 8 = 18, dan 18 + 5 = 23.",
  },
  "LESSON-WN-004-A/match": {
    en: "Which calculation tells this story: (15 + 3) × 7 or 15 + 3 × 7? It is 15 + 3 × 7: 3 packets of R7 make R21. R15 + R21 = R36.",
    af: "Watter berekening vertel hierdie storie: (15 + 3) × 7 of 15 + 3 × 7? Dit is 15 + 3 × 7: 3 pakkies van R7 maak R21. R15 + R21 = R36.",
  },
  "LESSON-WN-004-B/split": {
    en: "+ and − split 18 + 6 × 4 into terms.",
    af: "+ en − verdeel 18 + 6 × 4 in terme.",
  },
  // The picture shows both terms as numbers, so the words name both (review B4).
  "LESSON-WN-004-B/one-number": {
    en: "Each term becomes one number: 18 stays 18, and 6 × 4 is 24.",
    af: "Elke term word een getal: 18 bly 18, en 6 × 4 is 24.",
  },
  "LESSON-WN-004-B/more-terms": {
    en: "Two terms: 5 × 3 + 20 ÷ 4. Work each one.",
    af: "Twee terme: 5 × 3 + 20 ÷ 4. Werk elkeen uit.",
  },
  "LESSON-WN-004-B/more-sum": {
    en: "5 × 3 is 15. 20 ÷ 4 is 5. Together 20.",
    af: "5 × 3 is 15. 20 ÷ 4 is 5. Saam 20.",
  },
  "LESSON-WN-004-B/plain": {
    en: "When only + and − are left, go left to right: 25 − 7 + 3. 25 − 7 = 18, then 18 + 3 = 21.",
    af: "As net + en − oorbly, werk van links na regs: 25 − 7 + 3. 25 − 7 = 18, dan 18 + 3 = 21.",
  },
  "LESSON-WN-004-B/first": {
    en: "What is worked out first in 50 − 6 × 7? − splits it into 50 and 6 × 7. So 6 × 7 is worked out first.",
    af: "Wat word eerste uitgewerk in 50 − 6 × 7? − verdeel dit in 50 en 6 × 7. Dus word 6 × 7 eerste uitgewerk.",
  },
  "LESSON-WN-004-B/tap-terms": {
    en: "Work out each term of 7 × 3 + 2 × 9. The terms are 21 and 18: together 39.",
    af: "Werk elke term van 7 × 3 + 2 × 9 uit. Die terme is 21 en 18: saam 39.",
  },
};
/** Lesson B's frames (scene ids): the term picture. */
const B_IDS = new Set([
  "look",
  "split",
  "two-terms",
  "one-number",
  "combine",
  "more-terms",
  "more-sum",
  "plain",
  "tap-terms",
  "first",
]);
const value = (e) => {
  if (typeof e === "number") return e;
  const a = value(e.a);
  const b = value(e.b);
  return { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[e.op];
};
const written = (e) => {
  if (typeof e === "number") return String(e);
  const t = `${written(e.a)} ${e.op} ${written(e.b)}`;
  return e.br ? `(${t})` : t;
};
/** The terms of a calculation: split at + and − outside brackets, with the signs between. */
const terms = (e) =>
  typeof e !== "number" && (e.op === "+" || e.op === "−") && !e.br
    ? [...terms(e.a), e.op, ...terms(e.b)]
    : [e];
/**
 * Each term boxed on the top row; below it, the term as one number, shown once the frame's own
 * words work the terms out (count parts, reduced, a sum, or a worked or asked frame), "?" before.
 * A sum adds "=" and the answer.
 */
function termsTable(show, scene, language) {
  const worked =
    show.count === "parts" ||
    show.reduced ||
    show.sum ||
    scene.do.kind === "work" ||
    scene.do.kind === "ask";
  const sum = show.sum || scene.do.kind === "work";
  const columns = terms(show.e).map((t) =>
    typeof t === "string" ? [t, t] : [written(t), worked ? String(value(t)) : null],
  );
  if (sum) columns.push(["=", "="], ["", String(value(show.e))]);
  return {
    kind: "table",
    top: language === "af" ? "Terme" : "Terms",
    bottom: language === "af" ? "Getal" : "Number",
    columns,
  };
}
function buildD3() {
  const { lessons: d3, REVISION: rev } = require(join(lib, "d3-operations.cjs"));
  const [A, B] = d3();
  if (`${A.lessonId},${B.lessonId}` !== "LESSON-WN-004-A,LESSON-WN-004-B")
    throw new Error(`unexpected D3 lessons: ${A.lessonId},${B.lessonId}`);
  const opts = {
    words: D3_WORDS,
    say: (t) => t,
    picture: (scene, language) => {
      const show = scene.show;
      if (show && show.kind === "packets" && !show.sum)
        return { kind: "dots", rows: show.groups, cols: show.each };
      if (show && show.kind === "expr" && show.e && B_IDS.has(`${scene.id}`))
        return termsTable(show, scene, language);
      return undefined; // lesson A's calculations: in the text
    },
  };
  return {
    rows: [...libraryRows(A, "OPS7-ORDER", 1, opts), ...libraryRows(B, "OPS7-ORDER", 2, opts)],
    rev,
  };
}

/**
 * D1, Grade 2 tens and ones (MIF3 D1 draft, d1-place-value.cjs):
 *
 *   lesson A (tens and ones with blocks)           -> PV2-TENS explanation 1
 *   lesson B (big jumps and small jumps on a line)  -> PV2-TENS explanation 2
 *   lesson C (count and say how many)               -> CNT2-COUNT explanation 1
 *
 * Pictures: the library's blocks and rods -> the app's bundles of ten sticks, so the words say
 * "sticks" and "bundle" (stokkies, bondel); the number on the board -> a place-value chart; the
 * number line -> the app's number line, at most 5 numbers so it fits a phone: the big jumps of
 * ten, or (for the small jumps) one jump from the last ten to the number. LATER GRAPHICS ITEM:
 * a number line with big and small jumps in one picture. C has no second lesson, so there is no
 * step back yet (as D2).
 */
const DIGITS_46 = [
  { en: "The 4 stands for 4 tens: 40.", af: "Die 4 staan vir 4 tiene: 40." },
  {
    en: "The 6 stands for 6 ones. 40 and 6 make 46.",
    af: "Die 6 staan vir 6 ene. 40 en 6 maak 46.",
  },
];
const D1_WORDS = {
  "LESSON-PV-001-A/count": {
    en: "Count the sticks: 10 sticks!",
    af: "Tel die stokkies: 10 stokkies!",
  },
  // Lesson B's picture of the ones is ONE jump (from the last ten to the number), so the words
  // say one jump of 6 (or 8) ones, never "6 small jumps" (review N2).
  "LESSON-PV-001-B/small": {
    en: "Now one jump of 6 ones. We are on 46!",
    af: "Nou een sprong van 6 ene. Ons is by 46!",
  },
  "LESSON-PV-001-B/to-28": [
    {
      en: "Let's jump to 28 together. 10, 20.",
      af: "Kom ons spring saam na 28. 10, 20.",
      visual: { kind: "numberLine", numbers: [0, 10, 20], step: 10, forwards: true },
    },
    { en: "Then one jump of 8 ones. We are on 28!", af: "Dan een sprong van 8 ene. Ons is by 28!" },
  ],
  "LESSON-PV-001-B/how-many-big": [
    { en: "How many big jumps to 28?", af: "Hoeveel groot spronge tot by 28?" },
    {
      en: "The 2 in 28 stands for 2 tens. 2 big jumps.",
      af: "Die 2 in 28 staan vir 2 tiene. 2 groot spronge.",
    },
  ],
  "LESSON-PV-001-B/how-many-small": [
    { en: "How many ones from 20 to 28?", af: "Hoeveel ene van 20 tot by 28?" },
    { en: "One jump of 8 ones.", af: "Een sprong van 8 ene." },
    { en: "The 8 in 28 stands for 8 ones.", af: "Die 8 in 28 staan vir 8 ene." },
  ],
  // Short sentences for a Grade 2 reader, one idea per screen (review N5, N4).
  "LESSON-PV-001-A/make-tens": [
    { en: "Make tens from 23 sticks. 3 left over.", af: "Maak tiene van 23 stokkies. 3 bly oor." },
    { en: "23 is 2 tens and 3 ones.", af: "23 is 2 tiene en 3 ene." },
  ],
  "LESSON-PV-001-A/digits-46": DIGITS_46,
  "LESSON-PV-001-B/digits-46": DIGITS_46,
  "LESSON-PV-001-A/the-2": [
    { en: "What is the 2 in 23 worth?", af: "Wat is die 2 in 23 werd?" },
    {
      en: "It is 2 tens: 20. 23 is 20 and 3.",
      af: "Dit is 2 tiene: 20. 23 is 20 en 3.",
    },
  ],
  "LESSON-CNT-001-A/touch-10": {
    en: "Count each stick: 10 sticks!",
    af: "Tel elke stokkie: 10 stokkies!",
  },
};
const STICKS = {
  en: [
    [/\bblocks\b/g, "sticks"],
    [/\bblock\b/g, "stick"],
  ],
  af: [
    [/\bblokkies\b/g, "stokkies"],
    [/\bblokkie\b/g, "stokkie"],
  ],
};
function d1Picture(scene) {
  const d = scene.do;
  const show = d.kind === "tapCount" && d.after ? d.after : scene.show;
  if (!show) return undefined;
  if (show.kind === "blocks") {
    // Making tens: the picture shows the tens made.
    if (d.kind === "makeTens")
      return {
        kind: "bundles",
        tens: show.tens + Math.floor(show.loose / 10),
        ones: show.loose % 10,
      };
    return { kind: "bundles", tens: show.tens, ones: show.loose };
  }
  if (show.kind === "digits") {
    const n = Number(show.digits);
    const place = show.light === "tens" ? 1 : show.light === "ones" ? 0 : undefined;
    return {
      kind: "placeValue",
      numbers: [n],
      ...(place === undefined ? {} : { highlightPlace: place }),
    };
  }
  if (show.kind === "line") {
    const tens = Array.from({ length: show.big + 1 }, (_, i) => i * 10);
    if (show.small === 0 || show.light === "tens")
      return { kind: "numberLine", numbers: tens, step: 10, forwards: true };
    const from = show.big * 10;
    return {
      kind: "numberLine",
      numbers: [from, from + show.small],
      step: show.small,
      forwards: true,
    };
  }
  return undefined;
}
function buildD1() {
  const { lessons: d1, REVISION: rev } = require(join(lib, "d1-place-value.cjs"));
  const [A, B, C] = d1();
  const ids = [A, B, C].map((l) => l.lessonId).join(",");
  if (ids !== "LESSON-PV-001-A,LESSON-PV-001-B,LESSON-CNT-001-A")
    throw new Error(`unexpected D1 lessons: ${ids}`);
  const opts = {
    words: D1_WORDS,
    say: (t, lang) => STICKS[lang].reduce((s, [re, w]) => s.replace(re, w), t),
    picture: d1Picture,
  };
  return {
    rows: [
      ...libraryRows(A, "PV2-TENS", 1, opts),
      ...libraryRows(B, "PV2-TENS", 2, opts),
      ...libraryRows(C, "CNT2-COUNT", 1, opts),
    ],
    rev,
  };
}

writeOrCheck("D2", FILE, build(), REVISION);
const d3 = buildD3();
writeOrCheck("D3", join(root, "data", "journeys", "grade7-operations.json"), d3.rows, d3.rev);
const d1 = buildD1();
writeOrCheck("D1", join(root, "data", "journeys", "grade2-place-value.json"), d1.rows, d1.rev);
