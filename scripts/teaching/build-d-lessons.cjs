#!/usr/bin/env node
/**
 * Builds the lesson rows of data/diagnostics/grade6_decimals.json (D2, DRAFT):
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
 *   node scripts/teaching/build-d-lessons.cjs          write the lesson rows
 *   node scripts/teaching/build-d-lessons.cjs --check  fail if the file is out of date
 */
const { execFileSync } = require("node:child_process");
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..", "..");
const lib = join(root, "docs", "specs", "master-teaching-library", "mif3");
const { lessons, REVISION } = require(join(lib, "d2-decimals.cjs"));
const FILE = join(root, "data", "diagnostics", "grade6_decimals.json");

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
    "Compare 50 and 25 like whole numbers: 5 tens is more than 2 tens. So 0,5 is bigger.",
    "Vergelyk 50 en 25 soos heelgetalle: 5 tiene is meer as 2 tiene. Dus is 0,5 groter.",
    pv([50, 25], 1),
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
    "With ones: 3,5 or 3,48? Both have 3 ones. Then 50 hundredths against 48: 3,5 is bigger.",
    "Met ene: 3,5 of 3,48? Albei het 3 ene. Dan 50 honderdstes teen 48: 3,5 is groter.",
    pv([50, 48], 0),
  ],
  [
    "The rule: write both with two decimal places, then compare the hundredths like whole numbers.",
    "Die reël: skryf albei met twee desimale plekke, en vergelyk dan die honderdstes soos heelgetalle.",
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

const file = JSON.parse(readFileSync(FILE, "utf8"));
const lessonsNow = build();
if (process.argv.includes("--check")) {
  // Compared as data: the file itself is laid out by Prettier.
  if (JSON.stringify(file.lessons) !== JSON.stringify(lessonsNow)) {
    console.error(`${FILE} is out of date: run node scripts/teaching/build-d-lessons.cjs`);
    process.exit(1);
  }
  console.log(`D2 lessons up to date (library revision ${REVISION}).`);
} else {
  writeFileSync(FILE, JSON.stringify({ ...file, lessons: lessonsNow }, null, 2) + "\n");
  execFileSync("npx", ["prettier", "--write", FILE], { cwd: root, stdio: "ignore" });
  console.log(`Wrote ${lessonsNow.length} D2 lesson rows (library revision ${REVISION}).`);
}
