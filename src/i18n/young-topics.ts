/**
 * DRAFT, for a teacher to review: friendly topic names for children in Grades 1 to 3. The ATP names
 * topics for teachers ("Calculations (context-free)"); a seven-year-old reads "Sums". Only the
 * child's own screens show these. The stored CAPS and ATP wording never changes, parents keep
 * reading the official name, and a topic that is not in this list keeps its own name.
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
  [
    /^(position, orientation|language of position)/,
    { en: "Where things are", af: "Waar dinge is" },
  ],
  [
    /^(space (and|&) shape|ruimte en vorm)/,
    { en: "Shapes and where things are", af: "Vorms en waar dinge is" },
  ],
  [/^capacity(, volume| \/ volume)/, { en: "How much it holds", af: "Hoeveel dit hou" }],
  [/^length, mass, capacity/, { en: "Measuring", af: "Meet" }],
  [/^time: passing of time/, { en: "How long things take", af: "Hoe lank dinge duur" }],
];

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
    const maths = MATHS.find(([name]) => name.test(official));
    if (!maths) return displayTitle(title);
    const af = language.startsWith("af");
    const name = maths[1][af ? "af" : "en"];
    // Grade 3 works with hundreds too (its own objectives say so).
    if (gradeNumber === 3 && maths[1].en === "Tens and ones")
      return af ? "Honderde, tiene en ene" : "Hundreds, tens and ones";
    const range = official.match(/\bnumbers (\d+) to (\d+)/);
    if (range) return `${name}: ${range[1]} ${af ? "tot" : "to"} ${range[2]}`;
    const upTo = official.match(/\b(?:to|range) (\d+)/)?.[1];
    return upTo ? `${name} ${af ? "tot by" : "up to"} ${upTo}` : name;
  };
}
