/**
 * History: the child works with time and with sources (DRAFT). Three lessons:
 * - "timeline": put things in their place on a line of time, and see that a space is a number of years;
 * - "source": what a drawing, a diary page or a pot really shows, and what is only a guess;
 * - "compare": two letters about one thing, who wrote them, and whose side is missing.
 * The second way of each is another kind of work: order without years, from what was built; an object
 * without writing; one sign seen from two sides.
 *
 * All towns, letters, drawings and people here are made up, and the screen says so.
 */
import {
  endOf,
  marksOf,
  PARTS,
  PIECES,
  POT,
  type Building,
  type Dated,
  type DrawingPart,
  type DrawingScene,
  type StreetScene,
  type TimeScene,
} from "./history";
import { pick } from "./pick";
import type { Lang, SubjectLesson, SubjectStep } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

const wordsFor = (lang: Lang) => (lang === "af" ? AF : EN);
/** "This town is made up" stays on the screen for every step with the same kind of picture. */
const saidMadeUp = (steps: SubjectStep[]): SubjectStep[] => {
  let [kind, note]: [string | undefined, SubjectStep["note"]] = [undefined, undefined];
  return steps.map((s) => {
    if (s.note) [kind, note] = [s.scene?.kind, s.note];
    return !s.note && s.scene && s.scene.kind === kind ? { ...s, note } : s;
  });
};
const inEveryStep = (l: SubjectLesson): SubjectLesson => ({
  ...l,
  steps: saidMadeUp(l.steps),
  another: l.another && saidMadeUp(l.another),
});
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export type TimeOptions = {
  from: number;
  step: number;
  /** Placed first; then the three others. */
  first: Dated;
  others: [Dated, Dated, Dated];
  /** The child's own turn: a new town, and one more building for it. */
  town: [Dated, Dated, Dated];
  own: Dated;
  /** What the three pictures of the second way show, in the order of time. */
  built: [Building, Building, Building];
  /** How the pictures hang: the place of the oldest, the next and the newest. */
  hang: [number, number, number];
  /** The child's question has cards without a year. */
  undated?: true;
};

export function timelineLesson(lang: Lang, o: TimeOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.timeline;
  const the = (k: Building) => w.the(w.place[k]);
  const The = (k: Building) => cap(the(k));
  const line = (events: Dated[], more: Partial<TimeScene> = {}): TimeScene => ({
    kind: "time",
    from: o.from,
    step: o.step,
    names: w.place,
    events,
    ...more,
  });
  const byYear = (list: Dated[]) => [...list].sort((a, b) => a.year - b.year);

  // 1. One building to its piece of the line.
  const start = line([], { cards: [o.first] });
  const marks = marksOf(start);
  const piece = Math.floor((o.first.year - o.from) / o.step);
  // 2. The three others, the longest ago first.
  const rest = byYear(o.others);
  const all = byYear([o.first, ...o.others]);
  // 3. The widest space.
  const spaces = all.slice(1).map((b, i) => ({ a: all[i], b, years: b.year - all[i].year }));
  const widest = spaces.reduce((x, y) => (y.years > x.years ? y : x));
  const spaceName = (s: (typeof spaces)[number]) => t.both(The(s.a.key), the(s.b.key));
  const distance: SubjectStep = {
    ask: t.widest,
    scene: line(all),
    do: pick(
      spaceName(widest),
      spaces
        .filter((s) => s !== widest)
        .map((s) => ({ text: spaceName(s), reply: t.widestNo(String(s.years)) })),
      o.first.year,
    ),
    say: t.widestYes(String(widest.years), String(widest.a.year), String(widest.b.year)),
    after: line(all, { lit: [widest.a.year, widest.b.year], years: true }),
  };
  const undated: SubjectStep = {
    ask: t.undated,
    scene: line(all, { loose: t.loose }),
    do: pick(t.after(the("school")), [{ text: t.before(the("school")), reply: t.undatedNo }], 1),
    say: t.undatedYes,
    after: line(all, {
      loose: t.loose,
      lit: [all.find((e) => e.key === "school")!.year, endOf(o)],
    }),
  };
  // 4. Alone: a line without its own years.
  const town = byYear(o.town);
  const bare = line(town, { bare: true, cards: [o.own] });
  const edges = marksOf(bare);
  const space = edges.findIndex((y, i) => i > 0 && o.own.year < y) - 1;

  // The second way: nothing but what was built.
  const letters = ["A", "B", "C"];
  const order = o.hang.map((i) => letters[i]);
  const street = (n: number): StreetScene => ({
    kind: "street",
    names: w.place,
    items: letters.map((letter, i) => ({ letter, has: o.built.slice(0, o.hang.indexOf(i) + 1) })),
    placed: order.slice(0, n),
  });
  const [one, two, three] = order;
  const second = the(o.built[1]);
  return inEveryStep({
    kind: "timeline",
    prompt: t.prompt,
    answers: [],
    steps: [
      {
        ask: t.place(The(o.first.key), String(o.first.year)),
        scene: start,
        do: {
          kind: "spots",
          right: String(piece),
          spots: Array.from({ length: PIECES }, (_, i) => ({
            id: String(i),
            label: t.between(String(marks[i]), String(marks[i + 1])),
            reply:
              i < piece
                ? t.stops(String(marks[i + 1]), String(o.first.year))
                : t.starts(String(marks[i]), String(o.first.year)),
          })),
        },
        say: t.placed(String(o.first.year), String(marks[piece]), String(marks[piece + 1])),
        after: line([o.first], { lit: [marks[piece], marks[piece + 1]] }),
        note: { always: t.madeUp },
      },
      {
        ask: t.order,
        scene: line([o.first], { cards: o.others }),
        do: {
          kind: "trace",
          spots: o.others.map((e) => ({
            id: e.key,
            label: `${The(e.key)}, ${e.year}`,
            reply: t.orderNo,
          })),
          frames: rest.map((e, i) => ({
            tap: e.key,
            scene: line([o.first, ...rest.slice(0, i + 1)], i < 2 ? { cards: o.others } : {}),
            say: t.ordered[i](The(e.key), String(e.year)),
          })),
        },
      },
      o.undated ? undated : distance,
      {
        ask: t.own(The(o.own.key), String(o.own.year)),
        scene: bare,
        do: {
          kind: "spots",
          right: String(space),
          spots: edges.slice(1).map((_, i) => ({
            id: String(i),
            label:
              i === 0
                ? t.beforeAll(the(town[0].key))
                : i === town.length
                  ? t.afterAll(the(town[i - 1].key))
                  : t.between(the(town[i - 1].key), the(town[i].key)),
            reply:
              i < space
                ? t.ownLater(The(town[i].key), String(town[i].year), String(o.own.year))
                : t.ownEarlier(
                    The(town[i - 1]?.key ?? town[0].key),
                    String(town[i - 1]?.year),
                    String(o.own.year),
                  ),
          })),
        },
        say:
          space === town.length
            ? t.ownLast(String(o.own.year), String(town[space - 1].year))
            : t.ownYes(String(town[space - 1].year), String(town[space].year)),
        after: line([...town, o.own], { bare: true, lit: [edges[space], edges[space + 1]] }),
        note: { always: t.madeUp },
        alone: true,
      },
      { ask: o.undated ? t.yoursUndated : t.yours },
    ],
    another: [
      {
        ask: t.pictures,
        scene: street(0),
        do: {
          kind: "trace",
          spots: letters.map((l) => ({ id: l, label: t.picture(l), reply: t.picturesNo })),
          frames: order.map((l, i) => ({ tap: l, scene: street(i + 1), say: t.pictured[i](l) })),
        },
        note: { always: t.nothingGone },
      },
      {
        ask: t.whenBuilt(second),
        scene: street(3),
        do: pick(
          t.pictureBetween(one, two),
          [
            { text: t.pictureBefore(one), reply: t.notYet(one, cap(second)) },
            { text: t.pictureBetween(two, three), reply: t.already(two, cap(second)) },
          ],
          o.hang[0],
        ),
        say: t.builtYes(one, two),
        after: street(3),
      },
      { ask: o.undated ? t.yoursUndated : t.yours },
    ],
  });
}

/** `object`: the question is about a thing without writing, so the pot comes first. */
export function sourceLesson(lang: Lang, object = false): SubjectLesson {
  const t = wordsFor(lang).source;
  const year = 1926;
  const drawing = (lit?: DrawingPart): DrawingScene => ({
    kind: "drawing",
    year,
    ...(lit && { lit }),
  });
  const parts = Object.keys(PARTS) as DrawingPart[];
  const page = { kind: "pages" as const, pages: [t.diary] };
  const street: SubjectStep[] = [
    {
      ask: t.when,
      scene: drawing(),
      do: {
        kind: "spots",
        right: parts.find((p) => PARTS[p] === "when")!,
        spots: parts.map((id) => ({ id, label: t.part[id], reply: t.whenNo[id] })),
      },
      say: t.whenYes(String(year)),
      after: drawing("date"),
      note: { always: t.madeUp },
    },
    {
      ask: t.water,
      scene: drawing(),
      do: {
        kind: "spots",
        right: parts.find((p) => PARTS[p] === "water")!,
        spots: parts.map((id) => ({ id, label: t.part[id], reply: t.waterNo[id] })),
      },
      say: t.waterYes,
      after: drawing("pump"),
    },
    {
      ask: t.nobody,
      scene: drawing(),
      do: pick(t.oneStreet, [{ text: t.proof, reply: t.proofNo }], 1),
      say: t.nobodyYes,
      after: drawing(),
    },
  ];
  const alone: SubjectStep = {
    ask: t.read,
    scene: page,
    do: pick(
      t.lamp,
      [
        { text: t.everyStreet, reply: t.everyStreetNo },
        { text: t.afraid, reply: t.afraidNo },
      ],
      1,
    ),
    say: t.lampYes,
    after: page,
    alone: true,
  };
  const pot: SubjectStep[] = [
    {
      ask: t.pot,
      scene: { kind: "pot" },
      do: {
        kind: "spots",
        right: (["bottom", "handle", "rim"] as const).find((p) => POT[p] === "soot")!,
        spots: (["bottom", "handle", "rim"] as const).map((id) => ({
          id,
          label: t.potPart[id],
          reply: t.potNo[id],
        })),
      },
      say: t.potYes,
      after: { kind: "pot", lit: "bottom" },
      note: { always: t.potMadeUp },
    },
    {
      ask: t.guess,
      scene: { kind: "pot" },
      do: pick(
        t.tired,
        [
          { text: t.fire, reply: t.fireNo },
          { text: t.chipped, reply: t.chippedNo },
        ],
        2,
      ),
      say: t.tiredYes,
      after: { kind: "pot" },
    },
  ];
  const [first, second] = object ? [pot, street] : [street, pot];
  return inEveryStep({
    kind: "source",
    prompt: t.prompt,
    answers: [],
    steps: [...first, alone, { ask: t.yours }],
    another: [...second, { ask: t.yours }],
  });
}

export function compareLesson(lang: Lang): SubjectLesson {
  const t = wordsFor(lang).compare;
  const [a, b] = t.letters;
  const both = { kind: "pages" as const, pages: [a, b] };
  const match = { kind: "pages" as const, pages: [t.match] };
  const sign = { kind: "sign" as const, names: t.names };
  return inEveryStep({
    kind: "compare",
    prompt: t.prompt,
    answers: [],
    steps: [
      {
        ask: t.agree,
        scene: both,
        do: pick(
          t.market,
          [
            { text: t.good, reply: t.goodNo },
            { text: t.bad, reply: t.badNo },
          ],
          1,
        ),
        say: t.agreeYes,
        after: both,
        note: { always: t.madeUp },
      },
      {
        ask: t.why,
        scene: { ...both, pages: [a] },
        do: pick(
          t.fewer,
          [
            { text: t.far, reply: t.farNo },
            { text: t.dirty, reply: t.dirtyNo },
          ],
          2,
        ),
        say: t.whyYes,
        after: both,
      },
      {
        ask: t.missing,
        scene: { ...both, known: true },
        do: pick(
          t.buyers,
          [
            { text: t.keeper, reply: t.keeperNo },
            { text: t.enough, reply: t.enoughNo },
          ],
          0,
        ),
        say: t.missingYes,
        after: { ...both, known: true },
      },
      {
        ask: t.fresh,
        scene: match,
        do: pick(
          t.otherTeam,
          [
            { text: t.again, reply: t.againNo },
            { text: t.away, reply: t.awayNo },
          ],
          2,
        ),
        say: t.freshYes,
        after: match,
        note: { always: t.matchMadeUp },
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      {
        ask: t.sign,
        scene: sign,
        do: pick(
          t.bothRight,
          [
            { text: t.only(t.names[0]), reply: t.onlyNo(t.names[1]) },
            { text: t.only(t.names[1]), reply: t.onlyNo(t.names[0]) },
          ],
          2,
        ),
        say: t.signYes,
        after: sign,
      },
      {
        ask: t.other,
        scene: sign,
        do: pick(
          t.askOther,
          [
            { text: t.longer, reply: t.longerNo },
            { text: t.wrong, reply: t.wrongNo },
          ],
          1,
        ),
        say: t.otherYes,
        after: sign,
      },
      { ask: t.yours },
    ],
  });
}
