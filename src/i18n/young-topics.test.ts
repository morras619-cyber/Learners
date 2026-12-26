/** Friendly topic names for Grades 1 to 3: only there, and never an official name lost by accident. */
import { describe, expect, it } from "vitest";
import { displayTitle } from "@/components/kids/title";
import { readTopicMap } from "@/curriculum/topic-map";
import { TOPIC_MAPS } from "@/db/seed";
import { topicNameFor } from "./young-topics";

/** Every Grade 1 to 3 maths topic of the plan (December 2026), as the plan writes it. */
const OFFICIAL = [
  "Calculations (context- free)",
  "Calculations (context-free)",
  "Capacity",
  "Capacity / Volume:",
  "Capacity, volume",
  "Context-free calculations to 10",
  "Context-free calculations to 15",
  "Context-free calculations to 20",
  "Context-free calculations to 5",
  "Count objects reliably",
  "Count objects reliably to 10",
  "Count objects reliably to 1000",
  "Count objects reliably to 20",
  "Count objects reliably to 40",
  "Count objects reliably to 50",
  "Count objects reliably to 500",
  "Count objects reliably to 700",
  "Counting - integrated with number patterns and mental maths",
  "Counting – integrate with number patterns and mental maths",
  "Counting – integrated with number patterns and mental maths",
  "Counting: Integrated with number patterns and mental maths",
  "DATA HANDLING",
  "DATA HANDLING (integrates with NOR)",
  "DATA HANDLING IS INTEGRATED WITH ALL CONTENT AREAS WHERE POSSIBLE",
  "DATA HANDLING can integrate with (S&S)",
  "DATA HANDLING integrated with NOR, S&S",
  "Describe, compare and order numbers to 10",
  "Describe, compare and order numbers to 15",
  "Describe, compare and order numbers to 20",
  "Describe, compare and order numbers to 25",
  "Describe, compare and order numbers to 5 (use a number line)",
  "Describe, compare and order numbers to 500",
  "Describe, compare and order numbers to 700",
  "Describe, compare and order numbers to 75",
  "Describe, compare and order numbers to 99",
  "Describe, compare and order numbers to 999",
  "Describe, compare and order up to 10 objects",
  "Describe, compare and order up to 15 objects",
  "Describe, compare and order up to 20 objects",
  "Describe, compare and order up to 5 objects",
  "Describe, compare, and order numbers to 50",
  "Fractions",
  "Geometric Patterns",
  "Geometric patterns",
  "Geometric patterns (Integrated with 3D objects)",
  "Geometric patterns:",
  "Language of position and views",
  "Length",
  "Length, Mass, Capacity",
  "Length, Mass, Capacity – practise more problem solving using formal units of measuring",
  "Mass",
  "Mental maths",
  "Mental maths number range 10",
  "Mental maths number range 15",
  "Mental maths number range 20",
  "Mental maths number range 5",
  "Mental maths: Number range 100",
  "Mental maths: Number range 25",
  "Mental maths: Number range 50",
  "Mental maths: Number range 700",
  "Mental maths: Number range 75",
  "Mental maths: number range 500",
  "Mental maths: number range 750",
  "Number symbols and number names",
  "PATTERNS, FUNCTIONS & ALGEBRA",
  "PATTERNS, FUNCTIONS AND ALGEBRA",
  "Place Value to 15",
  "Place value",
  "Place value of numbers 11 to 25",
  "Place value to 20",
  "Position, orientation and views",
  "Position, orientation, and views:",
  "Position, orientation, views and direction (vocabulary)",
  "SPACE & SHAPE",
  "SPACE AND SHAPE",
  "SPACE AND SHAPE (S&S)",
  "SPACE AND SHAPE integrate with DATA H.",
  "Solve Problems in context up to 999",
  "Solve problems in context",
  "Solve problems in context and explain solutions to problems",
  "Solve problems in context to 50",
  "Solve problems in context to 75",
  "Solve problems in context to 99",
  "Solve problems in context up to 400",
  "Solve problems in context up to 700",
  "Solve problems in context up to 99",
  "Solve problems in context, explain solutions to problems",
  "Solve problems in context, explain solutions to problems to at least 20",
  "Telling the time",
  "Telling time",
  "Time",
  "Time: Passing of time",
];

const en = topicNameFor({ gradeNumber: 2, language: "en" });
const af = topicNameFor({ gradeNumber: 2, language: "af" });

describe("topicNameFor", () => {
  it.each([
    ["Calculations (context-free)", "Sums", "Somme"],
    ["Calculations (context- free)", "Sums", "Somme"],
    ["Context-free calculations to 20", "Sums up to 20", "Somme tot by 20"],
    ["Solve problems in context up to 400", "Story sums up to 400", "Storiesomme tot by 400"],
    ["Mental maths: Number range 50", "Mental maths up to 50", "Hoofrekene tot by 50"],
    ["Place value of numbers 11 to 25", "Tens and ones: 11 to 25", "Tiene en ene: 11 tot 25"],
    ["Plekwaarde", "Tens and ones", "Tiene en ene"],
    // Language subjects keep the language of the subject.
    ["PHONICS", "Sounds and letters", "Sounds and letters"],
    ["READING – GROUP GUIDED READING", "Reading in a group", "Reading in a group"],
    ["LEES- GROEPBEGELEIDE LEES", "Lees in ’n groep", "Lees in ’n groep"],
    ["LEES – GEDEELDE LEES", "Lees saam", "Lees saam"],
    // Plain already: as before.
    ["Fractions", "Fractions", "Fractions"],
    ["READING", "Reading", "Reading"],
  ])("%s", (official, english, afrikaans) => {
    expect(en(official)).toBe(english);
    expect(af(official)).toBe(afrikaans);
  });

  it.each([
    [1, "Geometric patterns", "Patterns", "Patrone"],
    [1, "PATTERNS, FUNCTIONS & ALGEBRA", "Make your own patterns", "Maak jou eie patrone"],
    [1, "Position, orientation and views", "Where things are", "Waar dinge is"],
    [
      1,
      "Position, orientation, views and direction (vocabulary)",
      "Following directions",
      "Volg aanwysings",
    ],
    [1, "Time: Passing of time", "Time goes by", "Tyd gaan verby"],
    [2, "Geometric patterns", "Shape patterns", "Vormpatrone"],
    [2, "SPACE AND SHAPE (S&S)", "Space and shape", "Ruimte en vorm"],
    [3, "SPACE & SHAPE", "Space and shape", "Ruimte en vorm"],
    // Only two-digit numbers in Term 1, so no "hundreds".
    [3, "Place value", "What each digit is worth", "Wat elke syfer werd is"],
  ])("Grade %i: %s", (gradeNumber, official, english, afrikaans) => {
    expect(topicNameFor({ gradeNumber, language: "en" })(official)).toBe(english);
    expect(topicNameFor({ gradeNumber, language: "af" })(official)).toBe(afrikaans);
  });

  it("a name goes through twice unchanged (the board gets it that way)", () => {
    for (const t of ["Calculations (context-free)", "PHONICS", "SPACE AND SHAPE"])
      expect(en(en(t))).toBe(en(t));
  });

  it("Grade 4 and up keep the official names", () => {
    const four = topicNameFor({ gradeNumber: 4, language: "en" });
    expect(four("Calculations (context-free)")).toBe("Calculations (context-free)");
    expect(four("COMMON FRACTIONS")).toBe(displayTitle("COMMON FRACTIONS"));
  });

  it("two topics of one term share a name only where the plan itself gives them one", async () => {
    const plain = (t: string) =>
      displayTitle(t)
        .toLowerCase()
        .replace(/[^a-zà-ÿ0-9]+/g, " ")
        .trim();
    let terms = 0;
    for (const path of TOPIC_MAPS) {
      const { source, topics } = await readTopicMap(path);
      if (source.grade > 3) continue;
      for (const language of ["en", "af"]) {
        const name = topicNameFor({ gradeNumber: source.grade, language });
        for (const term of new Set(topics.map((t) => t.term))) {
          terms++;
          const seen = new Map<string, string>();
          for (const { title } of topics.filter((t) => t.term === term)) {
            const before = seen.get(name(title));
            if (before !== undefined) expect(plain(title), `${path} ${term}`).toBe(plain(before));
            seen.set(name(title), title);
          }
        }
      }
    }
    expect(terms).toBeGreaterThan(100);
  }, 120_000);

  it("no Grade 1 to 3 maths topic is left with teacher words, in either language", () => {
    for (const t of OFFICIAL) {
      expect(en(t), t).not.toMatch(/context|reliably|integrat|orientation|functions|range|S&S/i);
      if (!/^(Capacity|Fractions|Length|Mass|Mental maths|Tell|Time)/.test(t))
        expect(af(t), t).not.toMatch(/\b(numbers|objects|patterns|shape|counting|things)\b/i);
    }
  });
});
