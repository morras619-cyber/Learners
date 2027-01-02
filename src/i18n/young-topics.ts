/**
 * DRAFT, for a teacher to review: friendly topic names for children in Grades 1 to 3. The ATP names
 * topics for teachers ("Calculations (context-free)"); a seven-year-old reads "Sums". Only the
 * child's own screens show these alone; parents read the official name beside them
 * (topic-names-for-parents.ts). The stored CAPS and ATP wording never changes, and a topic that is
 * not in this list keeps its own name.
 * The Afrikaans still needs a language reviewer.
 */
import { displayTitle } from "@/components/kids/title";

type Names = { en: string; af: string };
/** An official name, and the friendly one. A number in the official name ("to 20") is kept. */
const MATHS: [official: RegExp, names: Names][] = [
  [/^(context-? ?free calculations|calculations \(context- ?free\))/, { en: "Sums", af: "Somme" }],
  [/^solve problems in context/, { en: "Story sums", af: "Storiesomme" }],
  [/^count objects reliably/, { en: "Counting things", af: "Tel dinge" }],
  [/^counting ?[-–:] ?integrated? with/, { en: "Counting", af: "Tel" }],
  [/^describe, compare,? and order numbers/, { en: "Comparing numbers", af: "Vergelyk getalle" }],
  [
    /^describe, compare and order up to \d+ objects/,
    { en: "Comparing groups", af: "Vergelyk groepe" },
  ],
  [
    /^mental maths: number range|^mental maths number range/,
    { en: "Mental maths", af: "Hoofrekene" },
  ],
  [
    /^(number symbols and number names|getal ?simbole en getalname)/,
    { en: "Numbers and number words", af: "Getalle en getalwoorde" },
  ],
  [/^(place value|plekwaarde)/, { en: "Tens and ones", af: "Tiene en ene" }],
  [/^(data handling|datahantering)/, { en: "Sorting and graphs", af: "Sorteer en grafieke" }],
  [/^(patterns, functions|patrone, funksies)/, { en: "Patterns", af: "Patrone" }],
  [/^(geometric patterns|geometriese patrone)/, { en: "Shape patterns", af: "Vormpatrone" }],
  // Before "Position, orientation and views": this one is about following instructions.
  [
    /^(position, orientation, views and direction|posisie, oriëntasie, aansigte en rigting)/,
    { en: "Following directions", af: "Volg aanwysings" },
  ],
  [
    /^(position, orientation|language of position)/,
    { en: "Where things are", af: "Waar dinge is" },
  ],
  [
    // Sometimes only shapes, sometimes only places: just the name, without "(S&S)" and the like.
    /^(space (and|&) shape|ruimte en vorm)/,
    { en: "Space and shape", af: "Ruimte en vorm" },
  ],
  [/^capacity(, volume| \/ volume)/, { en: "How much it holds", af: "Hoeveel dit kan hou" }],
  [/^length, mass, capacity/, { en: "Measuring", af: "Meet" }],
  [/^time: passing of time/, { en: "Time goes by", af: "Tyd gaan verby" }],
];

/** Where one grade's plan means something else by the same title (its own objectives say so). */
const IN_GRADE: Record<number, [official: RegExp, names: Names][]> = {
  1: [
    // Number patterns too.
    [/^(geometric patterns|geometriese patrone)/, { en: "Patterns", af: "Patrone" }],
    // Children make and draw their own ones here.
    [
      /^(patterns, functions|patrone, funksies)/,
      { en: "Make your own patterns", af: "Maak jou eie patrone" },
    ],
  ],
  // Two-digit numbers in Term 1, hundreds after that: a name that is true in every term.
  3: [
    [/^(place value|plekwaarde)/, { en: "What each digit is worth", af: "Wat elke syfer werd is" }],
  ],
};

/** Language subjects: the name stays in the language of the subject, whatever the child reads. */
const LANGUAGES: [official: RegExp, name: string][] = [
  [/^phonics$/, "Sounds and letters"],
  [/^klanke$/, "Klanke en letters"],
  [
    /^(reading [-–] )?(group )?guided reading|^reading [-–] group guided reading/,
    "Reading in a group",
  ],
  [/^reading [-–] shared reading/, "Reading together"],
  [/^lees ?[-–] ?groep ?begeleide lees/, "Lees in ’n groep"],
  [/^lees ?[-–] ?gedeelde lees/, "Lees saam"],
  [/^writing ?[:(]/, "Writing"],
  [/^kreatiewe skryf/, "Skryf jou eie stories"],
  [/^listening and speaking/, "Listening and speaking"],
  [/^luister (en|&) praat/, "Luister en praat"],
];

type Reader = { gradeNumber: number; language: string };

/** A topic's name as this child reads it. */
export function topicNameFor({ gradeNumber, language }: Reader): (title: string) => string {
  if (gradeNumber > 3) return displayTitle;
  return (title) => {
    const official = title.trim().replace(/\s+/g, " ").toLowerCase();
    const own = LANGUAGES.find(([name]) => name.test(official));
    if (own) return own[1];
    const maths = [...(IN_GRADE[gradeNumber] ?? []), ...MATHS].find(([name]) =>
      name.test(official),
    );
    if (!maths) return displayTitle(title);
    const af = language.startsWith("af");
    const name = maths[1][af ? "af" : "en"];
    const range = official.match(/\bnumbers (\d+) to (\d+)/);
    if (range) return `${name}: ${range[1]} ${af ? "tot" : "to"} ${range[2]}`;
    const upTo = official.match(/\b(?:to|range) (\d+)/)?.[1];
    return upTo ? `${name} ${af ? "tot by" : "up to"} ${upTo}` : name;
  };
}
