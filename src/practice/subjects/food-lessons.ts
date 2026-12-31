/**
 * Natural Sciences: a food chain (DRAFT). The child builds it from what makes its own food, decides
 * where the energy goes and so how the arrow points, reads an arrow, follows the energy back, and
 * builds a longer chain alone. The second way starts from sentences and then takes one away.
 */
import { chainTo, type FoodScene, type Living } from "./food";
import { pick } from "./pick";
import type { Lang, SubjectLesson, SubjectStep } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

export type FoodOptions = {
  /** The last eater of the chain to build together, of the one to do alone, and of the second way. */
  last: Living;
  own: Living;
  other: Living;
  /** How the loose cards lie, by place in the chain. */
  table: number[];
  ownTable: number[];
  turns: number[];
  /** The word "producer" comes in Grade 6 (2026 ATP); Grade 5 only says that a plant makes food. */
  producer?: boolean;
};

export function foodLesson(lang: Lang, o: FoodOptions): SubjectLesson {
  const w = (lang === "af" ? AF : EN).food;
  const name = (x: Living) => w.names[x];
  const cap = (s: string) => s[0].toLocaleUpperCase("en") + s.slice(1);
  const food = (more: Partial<FoodScene> & { chain: Living[] }): FoodScene => ({
    kind: "food",
    names: w.names,
    places: more.chain.length,
    loose: [],
    ...more,
  });
  /** Tap them one by one, from what makes its own food. */
  const build = (
    chain: Living[],
    table: number[],
    says: (x: Living, i: number) => string,
  ): Pick<SubjectStep, "scene" | "do"> => {
    const cards = table.map((i) => chain[i]);
    const laid = (n: number) =>
      food({
        chain: chain.slice(0, n),
        places: chain.length,
        loose: cards.map((x) => (chain.indexOf(x) < n ? null : x)),
      });
    return {
      scene: laid(0),
      do: {
        kind: "trace",
        spots: cards.map((x) => ({ id: x, label: cap(name(x)), reply: w.notYet })),
        frames: chain.map((x, i) => ({
          tap: x,
          scene: i === chain.length - 1 ? food({ chain }) : laid(i + 1),
          say: says(x, i),
        })),
      },
    };
  };

  const chain = chainTo(o.last);
  const [a, b, c] = chain.map(name);
  const row = food({ chain });
  const joined = food({ chain, arrows: true });
  const own = chainTo(o.own);
  const other = chainTo(o.other);
  const [x, y, z] = other.map(name);
  const all = food({ chain: other, arrows: true });
  const arrows = (list: string[]) => list.join(" → ");

  return {
    kind: "food",
    prompt: w.prompt,
    answers: [],
    steps: [
      {
        ask: w.build,
        ...build(
          chain,
          o.table,
          (_, i) => [w.first(a, !!o.producer), w.next(b, a), w.full(c, b)][i],
        ),
      },
      {
        ask: w.gets(c, b),
        scene: row,
        do: pick(
          cap(w.the(c)),
          [
            { text: cap(w.the(b)), reply: w.eaten(b) },
            { text: cap(w.the(a)), reply: w.sunlight(a) },
          ],
          o.turns[0],
        ),
        say: w.points(b, c),
        after: joined,
      },
      {
        ask: w.read(arrows([a, b])),
        scene: { ...joined, lit: 0 },
        do: pick(
          w.eats(b, a),
          [
            { text: w.eats(a, b), reply: w.tip },
            { text: w.feeds(b, a), reply: w.tip },
          ],
          o.turns[1],
        ),
        say: w.readYes(b),
        after: { ...joined, lit: 0 },
      },
      {
        ask: w.source(c, a),
        scene: joined,
        do: {
          kind: "spots",
          right: chain[0],
          spots: chain.map((l, i) => ({
            id: l,
            label: cap(name(l)),
            reply: ["", w.back(b), w.end(c)][i],
          })),
        },
        say: w.sourceYes(a, b, c),
        after: { ...joined, sun: true },
      },
      {
        ask: w.own,
        ...build(own, o.ownTable, (l, i) =>
          i === 0
            ? w.ownFirst(name(l))
            : i < own.length - 1
              ? w.ownNext(name(l), name(own[i - 1]))
              : w.ownLast(name(l), name(own[i - 1])),
        ),
        alone: true,
      },
      { ask: w.yours },
    ],
    another: [
      {
        ask: w.tell(x, y, z),
        scene: food({ chain: [], places: 0, loose: [other[1], other[2], other[0]] }),
        do: pick(
          arrows([x, y, z]),
          [
            { text: arrows([z, y, x]), reply: w.tellBack(y, z) },
            { text: arrows([y, x, z]), reply: w.tellMix(x, y) },
          ],
          o.turns[2],
        ),
        say: w.tellYes,
        after: all,
      },
      {
        ask: w.lose(y),
        scene: { ...all, gone: other[1] },
        do: pick(
          cap(w.the(z)),
          [
            { text: cap(w.the(x)), reply: w.losePlant(x) },
            { text: w.nobody, reply: w.loseNobody(z) },
          ],
          o.turns[3],
        ),
        say: w.loseYes(y, z),
        after: { ...all, gone: other[1] },
        note: { always: w.model },
      },
      {
        ask: w.start(x),
        scene: { ...all, gone: other[0] },
        do: pick(
          w.both,
          [
            { text: w.only(y), reply: w.andThe(z) },
            { text: w.only(z), reply: w.andThe(y) },
          ],
          o.turns[4],
        ),
        say: w.startYes(x, z),
        after: { ...all, gone: other[0] },
        note: { always: w.model },
      },
      { ask: w.yours },
    ],
  };
}
