/**
 * Curriculum accuracy audit, P0 (docs/review/curriculum-audit/07-inaccurate-items.md, Tier 1):
 * questions that marked a right answer wrong or a wrong answer right. Each test keeps one fix
 * fixed. The percent/fraction template fix (P0 #3) is tested in src/practice/maths/maths.test.ts.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Block = {
  prompt: string;
  options?: Record<string, string>;
  targets?: Record<string, string>;
  why?: string;
  accept?: string[];
};
type Q = {
  id: string;
  answer?: unknown;
  en?: Block;
  af?: Block;
  closed?: boolean;
  pictures?: Record<string, string>;
};

function question(file: string, id: string): Q {
  const data = JSON.parse(readFileSync(`data/questions/${file}`, "utf8")) as { questions: Q[] };
  const q = data.questions.find((x) => x.id === id);
  if (!q) throw new Error(`${id} not found in ${file}`);
  return q;
}

/** The option text each target is matched with, per the answer key. */
function pairs(q: Q, lang: "en" | "af") {
  const b = q[lang]!;
  return Object.entries(q.answer as Record<string, string>).map(
    ([opt, target]) => `${b.options![opt]} = ${b.targets![target]}`,
  );
}

describe("curriculum audit P0: wrong marking stays fixed", () => {
  it("#1 Grade 3 Life Skills: bricks are made from clay, and the key says so", () => {
    const q = question("ls/grade3.json", "LS-G3-T4-01-02-Q3");
    expect(q.en!.options![q.answer as string]).toBe("clay");
    expect(q.af!.options![q.answer as string]).toBe("klei");
    expect(q.en!.why).toMatch(/clay/);
  });

  it("#2 Afrikaans collective nouns: each animal fits only one group word (trop/kudde suit both cattle and sheep)", () => {
    for (const [file, id] of [
      ["afrhl/grade7.json", "AFRHL-G7-T2-04-04-Q1"],
      ["afrfal/grade4.json", "AFRFAL-G4-T3-04-04-Q1"],
    ]) {
      const q = question(file, id);
      const b = q.af!;
      const animals = Object.values(b.options!);
      const words = Object.values(b.targets!);
      // Never both cattle and sheep with both "trop" and "kudde": either pairing is good Afrikaans.
      const ambiguous =
        animals.includes("beeste") &&
        animals.includes("skape") &&
        words.includes("trop") &&
        words.includes("kudde");
      expect(ambiguous, id).toBe(false);
      expect(pairs(q, "af"), id).toEqual(
        expect.arrayContaining(["bobbejane = troep", "skape = kudde", "bye = swerm"]),
      );
    }
  });

  it("#4 Grade 7 Technology accepts the taught word 'triangulering'", () => {
    const q = question("tech/grade7-written.json", "TECH-G7-T2-02-01-W2");
    expect(q.af!.accept).toContain("triangulering");
    expect(q.af!.accept).toContain("triangulasie");
  });

  it("#5 Grade 7 Music: 'layers of rhythm' is not translated as 'low rhythm'", () => {
    const q = question("camusic/grade7.json", "CAMUSIC-G7-T3-01-03-Q3");
    expect(q.af!.options!.b).toBe("Gelaagde ritmes");
    expect(Object.values(q.af!.options!)).not.toContain("Lae ritme");
  });

  it("#6 Grade 7 Natural Sciences accepts 'werweldiere' (KABV) for vertebrates", () => {
    const q = question("ns/grade7-written.json", "NS-G7-T1-02-07-W1");
    expect(q.af!.accept).toEqual(expect.arrayContaining(["werweldiere", "gewerweldes"]));
  });

  it("#7 Grade 7 Geography: 'watershed'/'waterskeiding' (a divide) is not accepted for a catchment", () => {
    const q = question("ssg/grade7-written.json", "SSG-G7-T4-01-07-W2");
    expect(q.closed).toBe(true);
    expect(q.en!.accept).toEqual(["catchment", "catchments"]);
    expect(q.af!.accept).not.toContain("waterskeiding");
    expect(q.af!.accept).toContain("opvanggebied");
  });

  it("#8 Grade 6 History accepts 'legislature' as well as 'Parliament'", () => {
    const q = question("ssh/grade6-written.json", "SSH-G6-T3-01-04-W1");
    expect(q.en!.accept).toEqual(expect.arrayContaining(["Parliament", "legislature"]));
    expect(q.af!.accept).toEqual(expect.arrayContaining(["Parlement", "wetgewer"]));
  });

  it("#9 Grade 1 Life Skills: the tooth picture answers 'Which one do we brush?' (not 'What do we brush?')", () => {
    // The picture word must stay "tooth"/"tand" (pictures.ts); the question asks which picture.
    const q = question("ls/grade1.json", "LS-G1-T1-03-05-Q1");
    expect(q.en!.prompt).toBe("Which one do we brush daily?");
    expect(q.af!.prompt).toBe("Watter een borsel ons elke dag?");
    expect(q.en!.options![q.answer as string]).toBe("tooth");
    expect(q.en!.why).toMatch(/teeth/);
  });
});
