/**
 * Which hand-written question gets which subject lesson (DRAFT). A lesson for the wrong question is
 * worse than none, so this is a list of question ids that were read one by one, never a search for
 * words. `read` is a short print of the question as it was read, in both languages: when the question
 * changes, it has no lesson until somebody has read it again (subjects.test.ts names it).
 *
 * Left out on purpose: questions whose answer IS what the lesson says ("What do we call a material
 * that lets electricity pass?"), and questions the lesson only touches.
 */
import { createHash } from "node:crypto";
import type { Ask } from "../words/kinds";
import { ATTACHED } from "./attached";
import { energyLesson, gapLesson, pathLesson, type GapThings } from "./circuit-lessons";
import { ITEMS, type ItemKey } from "./circuit";
import { compassLesson, gridLesson, scaleLesson, type ScaleOptions } from "./map-lessons";
import { TOWNS } from "./town";
import type { Lang, SubjectKind, SubjectLesson } from "./types";

type Read = Pick<Ask, "prompt" | "options" | "right"> & { targets?: string[] };
/** A short print of a question: its words, whatever order the answers stand in. */
export const printOf = (q: Read): string =>
  createHash("sha256")
    .update(
      JSON.stringify([
        q.prompt,
        [...q.options].sort(),
        [...q.right].sort(),
        [...(q.targets ?? [])].sort(),
      ]),
    )
    .digest("hex")
    .slice(0, 8);

/** Things named in the question, in either language: the lesson tests other things. */
const NAMED: Record<string, RegExp> = {
  nail: /\bnail|spyker/i,
  coin: /\bcoin|munt/i,
  key: /\bkey\b|sleutel/i,
  spoon: /spoon|lepel/i,
  ruler: /ruler|liniaal/i,
  glass: /glass|marble|glas/i,
  ceramic: /ceramic|\bcup\b|keramiek|beker/i,
  chalk: /chalk|kryt/i,
  rubber: /rubber|eraser|rekkie/i,
  cardboard: /cardboard|karton/i,
  wood: /wood|hout/i,
  plastic: /plastic|plastiek/i,
};
const SHAPE: Partial<Record<ItemKey, string>> = {
  coin: "coin",
  cardCoin: "coin",
  key: "key",
  woodKey: "key",
  spoon: "spoon",
  plasticSpoon: "spoon",
  ruler: "ruler",
  nail: "nail",
};
/** The same shape, size and grey colour: only the material differs. */
const PAIRS: [ItemKey, ItemKey][] = [
  ["coin", "cardCoin"],
  ["woodKey", "key"],
  ["plasticSpoon", "spoon"],
];

/** Things to test that the child's question does not name. */
export function thingsFor(q: Read): GapThings | null {
  const text = [q.prompt, ...q.options].join(" ");
  const free = (i: ItemKey) =>
    !(SHAPE[i] && NAMED[SHAPE[i]!].test(text)) && !NAMED[ITEMS[i]]?.test(text);
  const metals = (["nail", "coin", "key", "spoon", "ruler"] as ItemKey[]).filter(free);
  const others = (["chalk", "card", "eraser"] as ItemKey[]).filter(free);
  const smooth = (["marble", "cup"] as ItemKey[]).filter(free);
  const fakes = (["plasticSpoon", "woodKey", "cardCoin"] as ItemKey[]).filter(free);
  const twins = PAIRS.filter((p) => p.every(free));
  const pair = twins.find((p) => !p.includes(fakes[0])) ?? twins[0];
  if (metals.length < 2 || !others[0] || !smooth[0] || !fakes[0] || !pair) return null;
  return {
    first: metals[0],
    second: others[0],
    more: [smooth[0], metals[1]],
    fake: fakes[0],
    pair,
  };
}

/**
 * Lines and scales for the examples; those with a number of the child's question are left out. The
 * first line is never longer than 4 cm: its pieces must stay wide enough to tap on a small phone.
 */
const SCALES: ScaleOptions[] = [
  { stretches: [4], per: 25, back: 5, fresh: { cm: 3, per: 40 } },
  { stretches: [3], per: 200, back: 5, fresh: { cm: 4, per: 30 } },
  { stretches: [3], per: 30, back: 5, fresh: { cm: 4, per: 200 } },
  { stretches: [4], per: 200, back: 3, fresh: { cm: 5, per: 25 } },
  { stretches: [4], per: 40, back: 3, fresh: { cm: 3, per: 60 } },
  { stretches: [3], per: 60, back: 4, fresh: { cm: 5, per: 40 } },
];
const ROADS: ScaleOptions[] = [
  { stretches: [2, 1, 1], per: 20, back: 3, fresh: { cm: 5, per: 30 } },
  { stretches: [1, 2, 1], per: 40, back: 3, fresh: { cm: 3, per: 25 } },
  { stretches: [2, 2], per: 100, back: 3, fresh: { cm: 3, per: 20 } },
  { stretches: [1, 1, 2], per: 30, back: 5, fresh: { cm: 3, per: 40 } },
];

const words = (s: string) => s.toLocaleLowerCase("en").match(/[\p{L}\p{N}'-]+/gu) ?? [];
/** Is this answer, as whole words, the child's own answer? */
const tells = (answer: string, right: string[]) => {
  const a = ` ${words(answer).join(" ")} `;
  return right.some((r) => ` ${words(r.replace(/(\d)\s(?=\d{3})/g, "$1")).join(" ")} `.includes(a));
};

/** These lessons are about reading a drawing: they are not given without it. */
export const MAPS: SubjectKind[] = ["grid", "compass", "scale"];

/** Every lesson for this question that does not have the child's answer or numbers in it. */
export function subjectLessons(q: Ask): SubjectLesson[] {
  const use = q.id ? ATTACHED[q.id] : undefined;
  if (!use || use.read[q.language] !== printOf(q)) return [];
  const lang: Lang = q.language;
  const text = [q.prompt, ...q.options].join(" ");
  const numbers = (text.match(/\d+/g) ?? []).map(Number);
  const all: SubjectLesson[] = (() => {
    switch (use.kind) {
      case "path":
        return [pathLesson(lang, use)];
      case "gap": {
        const things = thingsFor(q);
        return things ? [gapLesson(lang, things)] : [];
      }
      case "energy":
        return [energyLesson(lang, use)];
      case "grid":
        return TOWNS.map((_, town) => gridLesson(lang, { ...use, town }));
      case "compass":
        return TOWNS.map((_, town) => compassLesson(lang, { ...use, town }));
      case "scale":
        return (use.road ? ROADS : SCALES)
          .filter((s) => !numbers.includes(s.per) && !numbers.includes(s.fresh.per))
          .map((s) => scaleLesson(lang, { ...s, ...(q.id!.includes("-G7-") && { ratio: true }) }));
    }
  })();
  // A block named in the question at all ("the school is in C2") is not used as an example either.
  const near = use.kind === "grid" ? [text] : q.right;
  return all.filter((l) => !l.answers.some((a) => tells(a, near)));
}
