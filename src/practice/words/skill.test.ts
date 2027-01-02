/**
 * The shared skill step: two questions are the same skill only if the same lesson answers both. Held
 * over every hand-written question in the bank, in each language children see it in.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { subjectLessons } from "../subjects";
import { ATTACHED } from "../subjects/attached";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { askedSide, wordKind, type Ask } from "./kinds";
import { languageAsk } from "./kinds-language";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";
import { drawnSkill, PARTLY_SIDED, wordSkill } from "./skill";

const bank = askedQuestions(process.cwd());
const byId = (id: string, language?: string) =>
  bank.find((q) => q.id === id && (!language || q.language === language))!;
const nameOf = (q: Ask) => {
  const s = drawnSkill(q.id) ?? wordSkill(q);
  return s && (s.side ? `${s.kind}#${s.side}` : s.kind);
};
const band = (q: Ask) => (q.grade <= 3 ? "1-3" : "4-7");

/** Questions that may share a skill although another lesson fits them: id and reason. None today. */
const EXCEPTIONS: Record<string, string> = {};

/** Worked out again here, straight from the lessons: every lesson whose own condition fits. */
const taughtBy = (q: Ask) => {
  const kind = wordKind(q);
  return (q.language === "af" ? LESSONS_AF : LESSONS_EN).filter(
    (l) => l.kind === kind && l.band === band(q) && (l.when?.(q) ?? true),
  );
};

describe("the same skill only if the same lesson answers both", () => {
  const groups = Map.groupBy(
    bank.filter((q) => !drawnSkill(q.id) && nameOf(q) && !Object.hasOwn(EXCEPTIONS, q.id)),
    (q) => `${q.language} ${band(q)} ${nameOf(q)}`,
  );

  it("every question of a skill has exactly the same lessons, and asks the same side", () => {
    expect(groups.size).toBeGreaterThan(900);
    const wrong: string[] = [];
    for (const [name, all] of groups) {
      const lessons = taughtBy(all[0]);
      const grammar = (q: Ask) =>
        languageAsk(q)?.kind === wordKind(q) ? languageAsk(q)!.ask : null;
      const side = (q: Ask) => askedSide(q) ?? grammar(q);
      // What the lessons of Grades 4 to 7 are chosen by never differs inside a skill.
      if (new Set(all.map(grammar).filter((a) => a !== null)).size > 1) wrong.push(`${name}: asks`);
      const other = all.find((q) => {
        const own = taughtBy(q);
        return (
          own.length === 0 ||
          own.length !== lessons.length ||
          own.some((l, i) => l !== lessons[i]) ||
          side(q) !== side(all[0])
        );
      });
      if (other) wrong.push(`${name}: ${all[0].id} and ${other.id}`);
    }
    expect(wrong).toEqual([]);
  });

  it("whichever lesson the child was shown, it fits every other question of the skill", () => {
    for (const [name, all] of groups)
      for (const q of all)
        for (const shown of lessonsFor(q)) {
          // The second way may be left out of it (choose.ts): the lesson is the same one.
          const same = taughtBy(all[0]).some((l) => l.steps === shown.steps);
          expect(same, `${name}: ${q.id}`).toBe(true);
        }
  });

  it("a drawn lesson: the same drawing task, with the same example settings", () => {
    const drawn = Object.keys(ATTACHED);
    expect(drawn.length).toBeGreaterThan(80);
    const teaching = ["eight", "opposite", "road", "undated", "object", "stall"];
    // What only changes the example, never what is taught.
    const example = ["kind", "read", "noAnother", "noSameEnd", "swap", "last", "own"];
    for (const ids of Map.groupBy(drawn, (id) => JSON.stringify(drawnSkill(id))).values()) {
      const settings = ids.map((id) => {
        const use = ATTACHED[id] as unknown as Record<string, unknown>;
        for (const key of Object.keys(use)) expect([...teaching, ...example], id).toContain(key);
        return JSON.stringify([use.kind, ...teaching.map((k) => use[k] ?? null)]);
      });
      expect(new Set(settings).size, ids.join(" ")).toBe(1);
    }
    expect(subjectLessons(byId("SSG-G4-T2-01-04-Q1", "en"))[0].kind).toBe("grid");
  });

  it("is never another one in Afrikaans, so a child may change language in between", () => {
    // A question may have a skill in one language only: then it is not asked alone in the other.
    const names = new Map<string, Set<string>>();
    for (const q of bank) {
      const name = nameOf(q);
      if (name) names.set(q.id, (names.get(q.id) ?? new Set()).add(name));
    }
    expect([...names].filter(([, s]) => s.size > 1).map(([id]) => id)).toEqual([]);
  });

  it.each([
    ["time-verb", "ENGFAL-G4-T2-04-02-Q1", "ENGFAL-G4-T2-04-02-Q9"],
    ["passive", "ENGHL-G6-T3-04-01-Q1", "ENGHL-G6-T3-04-04-Q9"],
    ["tense", "AFRFAL-G4-T1-04-01-Q9", "AFRFAL-G4-T1-04-02-Q9"],
    ["negative", "AFRFAL-G4-T1-04-05-Q2", "AFRFAL-G4-T1-04-05-Q5"],
    ["joining", "ENGFAL-G4-T3-04-02-Q11", "ENGFAL-G4-T3-04-04-Q10"],
    ["read-why", "ENGFAL-G1-T1-03-01-Q8", "ENGFAL-G1-T1-03-10-Q1"],
    ["sentence-marks", "AFRHL-G1-T2-04-21-Q8", "AFRHL-G1-T2-04-30-Q1"],
    ["word-sort", "ENGHL-G2-T3-04-08-Q1", "ENGHL-G2-T3-04-08-Q2"],
    ["small-form", "AFRHL-G3-T3-02-04-Q1", "AFRHL-G3-T3-02-05-Q1"],
    ["gap-who", "ENGFAL-G3-T2-07-01-Q2", "ENGFAL-G3-T2-07-02-Q1"],
    ["idea-acid-base", "NS-G7-T2-04-02-Q3", "NS-G7-T2-04-04-Q8"],
    ["sub-stiff-shape", "TECH-G7-T2-03-02-Q1", "TECH-G7-T2-03-02-Q4"],
  ])("%s: %s and %s are never the same skill", (kind, a, b) => {
    expect([wordKind(byId(a)), wordKind(byId(b))]).toEqual([kind, kind]);
    expect(nameOf(byId(a)) === null || nameOf(byId(a)) !== nameOf(byId(b))).toBe(true);
  });
});

describe("no skill where nobody settled what is asked", () => {
  it("a question without a side, of a kind that has sides, stands for nothing", () => {
    for (const id of ["EMS-G7-T1-02-01-Q3", "EMS-G7-T1-02-01-Q4", "EMS-G7-T1-02-01-Q6"]) {
      expect(wordKind(byId(id)), id).toBe("sub-barter");
      expect(nameOf(byId(id)), id).toBeNull();
    }
  });
  it("PARTLY_SIDED names every such kind of the languages, and no other", () => {
    const seen = new Map<string, Set<boolean>>();
    for (const q of bank) {
      const kind = wordKind(q);
      if (!kind || kind === "clue" || kind.startsWith("sub-")) continue;
      const grammar = languageAsk(q);
      const key = `${q.language} ${band(q)} ${kind}`;
      const sided = askedSide(q) !== null || grammar?.kind === kind;
      seen.set(key, (seen.get(key) ?? new Set()).add(sided));
    }
    const partly = [...seen].filter(([, s]) => s.size > 1).map(([key]) => key);
    expect(partly.sort()).toEqual([...PARTLY_SIDED].sort());
  });
  it("a clue made from the question itself teaches nothing about another one", () => {
    const clue = bank.find((q) => !drawnSkill(q.id) && wordKind(q) === "clue")!;
    expect(wordSkill(clue)).toBeNull();
  });
});

/**
 * A round keeps the name of the skill it checks in its plan, so a name that changes or moves to another
 * lesson loses what children did, or checks something else. New names may be added to the file. Never
 * change or remove one without a plan for the rounds that hold it; put a new lesson AFTER the others of
 * its kind, for the number in a name is its place.
 */
describe("the stored names stay as they are", () => {
  const file = path.join(process.cwd(), "src/practice/words/__fixtures__/skill-names.json");
  const kept = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>;
  it("every name on the list still belongs to its question", () => {
    expect(Object.keys(kept).length).toBeGreaterThan(800);
    const inEither = Map.groupBy(bank, (q) => q.id);
    const moved = Object.entries(kept)
      .filter(([name, id]) => !inEither.get(id)?.some((q) => nameOf(q) === name))
      .map(([name, id]) => `${id}: was ${name}`);
    expect(moved).toEqual([]);
  });
  it("every name in use is on the list", () => {
    const used = new Set(bank.map(nameOf).filter((n) => n !== null));
    expect([...used].filter((n) => !Object.hasOwn(kept, n))).toEqual([]);
  });
});
