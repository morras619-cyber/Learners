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
import { compareLesson, sourceLesson, timelineLesson, type TimeOptions } from "./history-lessons";
import { compassLesson, gridLesson, scaleLesson, type ScaleOptions } from "./map-lessons";
import { foodLesson, type FoodOptions } from "./food-lessons";
import { leverClassLesson, leverLesson, type LeverOptions } from "./lever-lessons";
import { budgetLesson, type BudgetOptions } from "./money-lessons";
import { TOWNS } from "./town";
import type { Lang, SubjectKind, SubjectLesson } from "./types";

/**
 * A print of everything about a question that a lesson was read against: which question it is, for which
 * grade and language, its words, its text and pictures, and its answers, in whatever order those stand.
 * Another print means that the question changed: then it has no lesson until somebody reads it again.
 */
export const printOf = (q: Ask): string =>
  createHash("sha256")
    .update(
      JSON.stringify([
        q.id,
        q.subject,
        q.grade,
        q.language,
        q.format,
        q.prompt,
        [...q.options].sort(),
        [...q.right].sort(),
        [...(q.targets ?? [])].sort(),
        q.passage ?? "",
        q.picture ?? "",
        (q.pictures ?? []).filter((x) => !!x).sort(),
        !!q.hideWords,
      ]),
    )
    .digest("hex")
    .slice(0, 16);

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
export function thingsFor(q: Pick<Ask, "prompt" | "options">): GapThings | null {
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

/**
 * Made-up towns on a line of time: two for the hundred years of Grades 4 and 5, two for the longer
 * line of Grades 6 and 7. A year of the child's question is never an example.
 */
const TIMES: TimeOptions[] = [
  {
    from: 1900,
    step: 20,
    first: { key: "school", year: 1948 },
    others: [
      { key: "clinic", year: 1977 },
      { key: "church", year: 1905 },
      { key: "dam", year: 1961 },
    ],
    town: [
      { key: "dam", year: 1921 },
      { key: "clinic", year: 1946 },
      { key: "church", year: 1977 },
    ],
    own: { key: "shop", year: 1958 },
    built: ["school", "church", "clinic"],
    hang: [1, 2, 0],
  },
  {
    from: 1900,
    step: 20,
    first: { key: "school", year: 1927 },
    others: [
      { key: "dam", year: 1941 },
      { key: "shop", year: 1983 },
      { key: "church", year: 1906 },
    ],
    town: [
      { key: "church", year: 1924 },
      { key: "shop", year: 1953 },
      { key: "clinic", year: 1975 },
    ],
    own: { key: "dam", year: 1937 },
    built: ["church", "shop", "school"],
    hang: [2, 0, 1],
  },
  {
    from: 1750,
    step: 50,
    first: { key: "school", year: 1866 },
    others: [
      { key: "dam", year: 1894 },
      { key: "well", year: 1768 },
      { key: "clinic", year: 1958 },
    ],
    town: [
      { key: "well", year: 1803 },
      { key: "dam", year: 1856 },
      { key: "clinic", year: 1912 },
    ],
    own: { key: "school", year: 1888 },
    built: ["school", "church", "shop"],
    hang: [1, 0, 2],
  },
  {
    from: 1750,
    step: 50,
    first: { key: "school", year: 1788 },
    others: [
      { key: "clinic", year: 1916 },
      { key: "well", year: 1761 },
      { key: "dam", year: 1871 },
    ],
    town: [
      { key: "well", year: 1809 },
      { key: "school", year: 1861 },
      { key: "dam", year: 1929 },
    ],
    own: { key: "clinic", year: 1983 },
    built: ["school", "clinic", "church"],
    hang: [2, 1, 0],
  },
];

/** Made-up plans: two of a learner's month, two of a stall. */
const PLANS: BudgetOptions[] = [
  {
    income: ["carWash", 240],
    out: [
      ["taxi", 120],
      ["soap", 35],
      ["airtime", 55],
      ["movie", 80],
    ],
    less: [2, 20],
    table: [2, 1, 0, 4, 3],
    own: {
      income: [
        ["garden", 180],
        ["gift", 100],
      ],
      out: [
        ["taxi", 130],
        ["airtime", 45],
        ["book", 70],
      ],
    },
    bar: {
      income: 300,
      extra: ["eggs", 60],
      blocks: [
        ["taxi", 120],
        ["airtime", 80],
        ["game", 140],
      ],
      instead: ["movie", 60],
    },
  },
  {
    income: ["dogs", 320],
    out: [
      ["taxi", 140],
      ["treats", 40],
      ["data", 75],
      ["game", 125],
    ],
    less: [2, 25],
    table: [3, 2, 4, 0, 1],
    own: {
      income: [
        ["eggs", 150],
        ["gift", 90],
      ],
      out: [
        ["taxi", 140],
        ["airtime", 60],
        ["shirt", 75],
      ],
    },
    bar: {
      income: 400,
      extra: ["garden", 90],
      blocks: [
        ["taxi", 150],
        ["data", 110],
        ["game", 180],
      ],
      instead: ["movie", 80],
    },
  },
  {
    stall: true,
    income: ["customers", 480],
    out: [
      ["oranges", 260],
      ["cups", 90],
      ["ice", 80],
      ["music", 120],
    ],
    less: [1, 20],
    table: [1, 4, 2, 0, 3],
    own: {
      income: [
        ["friday", 210],
        ["saturday", 240],
      ],
      out: [
        ["fruit", 230],
        ["bowls", 95],
        ["spoons", 40],
      ],
    },
    bar: {
      income: 500,
      extra: ["buyers", 40],
      blocks: [
        ["fruit", 200],
        ["cups", 120],
        ["tent", 220],
      ],
      instead: ["flags", 90],
    },
  },
  {
    stall: true,
    income: ["customers", 320],
    out: [
      ["maize", 150],
      ["oil", 60],
      ["boxes", 70],
      ["balloons", 90],
    ],
    less: [2, 30],
    table: [4, 3, 1, 2, 0],
    own: {
      income: [
        ["friday", 160],
        ["saturday", 190],
      ],
      out: [
        ["rolls", 120],
        ["sausages", 190],
        ["sauce", 75],
      ],
    },
    bar: {
      income: 360,
      extra: ["buyers", 30],
      blocks: [
        ["maize", 150],
        ["oil", 90],
        ["tent", 160],
      ],
      instead: ["flags", 70],
    },
  },
];

const LEVERS: LeverOptions[] = [
  {
    load: 6,
    light: 2,
    cm: 60,
    own: [{ pivot: 4 }, { pivot: 2, mirrored: true }, { pivot: 6 }],
    turns: [1, 2, 0, 1],
  },
  {
    load: 12,
    light: 4,
    cm: 45,
    own: [{ pivot: 6, mirrored: true }, { pivot: 4 }, { pivot: 2 }],
    turns: [2, 1, 1, 0],
  },
];

const FOODS: FoodOptions[] = [
  {
    last: "spider",
    own: "caracal",
    other: "python",
    table: [1, 2, 0],
    ownTable: [2, 0, 3, 1],
    turns: [1, 2, 1, 0, 2],
  },
  {
    last: "python",
    own: "caracal",
    other: "spider",
    table: [2, 0, 1],
    ownTable: [3, 1, 0, 2],
    turns: [2, 0, 2, 1, 1],
  },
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
      case "timeline":
        return TIMES.filter((x) => x.from === (q.grade <= 5 ? 1900 : 1750))
          .filter((x) =>
            [x.first, ...x.others, ...x.town, x.own].every((e) => !numbers.includes(e.year)),
          )
          .map((x) => timelineLesson(lang, { ...x, ...(use.undated && { undated: true }) }));
      case "source":
        return [sourceLesson(lang, use.object)];
      case "compare":
        return [compareLesson(lang)];
      case "budget":
        return PLANS.filter((p) => !!p.stall === !!use.stall).map((p) => budgetLesson(lang, p));
      case "lever":
        return LEVERS.map((x) => leverLesson(lang, x));
      case "food":
        return FOODS.map((x) => foodLesson(lang, { ...x, producer: q.grade >= 6 }));
      case "leverClass":
        return [leverClassLesson(lang, use.own)];
    }
  })();
  // A block named in the question at all ("the school is in C2") is not used as an example either.
  const near = use.kind === "grid" ? [text] : q.right;
  return all.filter((l) => !l.answers.some((a) => tells(a, near)));
}
