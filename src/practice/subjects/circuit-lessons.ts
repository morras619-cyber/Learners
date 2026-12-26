/**
 * Natural Sciences: the child runs a circuit (DRAFT). Look, say what you think, change ONE thing, see
 * what happens, say why, then do a new one alone. Three lessons:
 * - "path": a gap anywhere stops everything;
 * - "gap": which things close a gap, and what they have in common;
 * - "energy": what the cell, the wires and the device each do.
 * The second way of each is another kind of work: following the path part by part; two things that
 * differ in one way only (a fair test); boxes with arrows.
 */
import { works, type CircuitScene, type Device, type ItemKey, conducts } from "./circuit";
import type { Lang, Option, Spot, SubjectLesson, SubjectStep } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

const wordsFor = (lang: Lang) => (lang === "af" ? AF : EN);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type PathOptions = {
  /** What is broken in the example: never the thing the child's question is about. */
  broken: "switch" | "wire";
  /** Without the circuit whose two wires come from one end of the cell. */
  noSameEnd?: true;
};

export function pathLesson(lang: Lang, o: PathOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.path;
  const good: CircuitScene = {
    kind: "circuit",
    cell: "good",
    device: "bulb",
    ...(o.broken === "switch" && { switch: "closed" as const }),
  };
  const first: CircuitScene =
    o.broken === "switch" ? { ...good, switch: "open" } : { ...good, broken: "left" };
  const other: CircuitScene =
    o.broken === "switch" ? { ...good, broken: "right" } : { ...good, broken: "device" };
  /** The parts of a circuit to tap, with what to look at when the path does not stop there. */
  const parts = (c: CircuitScene): Spot[] =>
    (["left", "device", "right", "cell"] as const).map((id) => {
      const key = id === "left" && c.switch ? "leftSwitch" : id;
      return { id, label: w.spot[key], reply: t.goOn[key] };
    });
  const plain: CircuitScene = { kind: "circuit", cell: "good", device: "bulb" };
  const trio: CircuitScene[] = [
    { ...plain, broken: "right" },
    plain,
    o.noSameEnd ? { ...plain, broken: "device" } : { ...plain, sameEnd: true },
  ];
  const lit = trio.findIndex(works);
  const traced = (...x: NonNullable<CircuitScene["traced"]>): CircuitScene => ({
    ...plain,
    traced: x,
  });
  return {
    kind: "path",
    prompt: t.prompt,
    answers: [],
    steps: [
      {
        ask: t.findBreak,
        scene: first,
        do: { kind: "spots", spots: parts(first), right: "left" },
        say: t.found,
        after: { ...first, point: true },
      },
      {
        ask: t.guess,
        scene: { ...first, point: true },
        do: {
          kind: "guess",
          run: t.close,
          options: [
            { text: t.lights, reply: t.guessedRight },
            { text: t.staysOff, reply: t.guessedOther },
          ],
        },
        say: t.noGuess,
        after: good,
        note: { always: w.gap.safe, after: t.model },
      },
      {
        ask: t.whatChanged,
        scene: good,
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: t.moreEnergy, reply: t.moreEnergyNo },
            { text: t.whole, reply: "" },
            { text: t.oneSide, reply: t.oneSideNo },
          ],
        },
        say: t.whyLights,
        after: good,
      },
      {
        ask: o.broken === "switch" ? t.secondSwitch : t.secondWire,
        scene: other,
        do: { kind: "spots", spots: parts(other), right: other.broken! },
        say: o.broken === "switch" ? t.foundWire : t.foundHolder,
        after: { ...other, point: true },
      },
      {
        ask: t.which,
        scene: { kind: "trio", items: trio },
        do: {
          kind: "spots",
          spots: trio.map((c, i) => ({
            id: String(i),
            label: w.spot.circuit(String(i + 1)),
            reply: c.sameEnd ? t.noWayBack : c.broken === "device" ? t.bulbLoose : t.hasGap,
          })),
          right: String(lit),
        },
        say: t.thisOne,
        after: { kind: "trio", items: trio, shown: true },
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      {
        ask: t.trace,
        scene: traced(),
        do: {
          kind: "trace",
          spots: (["left", "device", "right", "cell"] as const).map((id) => ({
            id,
            label: w.spot[id],
            reply: t.traceNo,
          })),
          frames: [
            { tap: "left", scene: traced("left"), say: t.traceSteps.left },
            { tap: "device", scene: traced("left", "device"), say: t.traceSteps.device },
            { tap: "right", scene: traced("left", "device", "right"), say: t.traceSteps.right },
            {
              tap: "cell",
              scene: traced("left", "device", "right", "cell"),
              say: t.traceSteps.cell,
            },
          ],
        },
        note: { after: t.model },
      },
      {
        ask: t.beforeGap,
        scene: { ...plain, broken: "right" },
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: t.reachedFirst, reply: t.reachedFirstNo },
            { text: t.noReturn, reply: "" },
          ],
        },
        say: t.noReturnWhy,
        after: { ...plain, broken: "right", point: true },
      },
      { ask: t.yours },
    ],
  };
}

/** Things to test: two that light the bulb and two that do not. The third is hard, or it shines. */
export type GapThings = {
  first: ItemKey;
  second: ItemKey;
  more: [ItemKey, ItemKey];
  fake: ItemKey;
  pair: [ItemKey, ItemKey];
};

export function gapLesson(lang: Lang, x: GapThings): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.gap;
  const the = (i: ItemKey) => w.the(w.item[i]);
  const empty: CircuitScene = { kind: "circuit", cell: "good", device: "bulb", test: "air" };
  const put = (item: ItemKey): SubjectStep => {
    const after: CircuitScene = { ...empty, test: item };
    const on = works(after);
    const say = (guess: boolean | null) => t.result(cap(the(item)), on, guess);
    return {
      ask: t.put(the(item)),
      scene: { ...empty, ready: item },
      do: {
        kind: "guess",
        run: t.run,
        options: [
          { text: w.path.lights, reply: say(true) },
          { text: w.path.staysOff, reply: say(false) },
        ],
      },
      say: say(null),
      after,
      ...(item === x.first && { note: { always: t.safe } }),
    };
  };
  const all = [x.first, x.second, ...x.more];
  const results = {
    kind: "results" as const,
    items: all.map((item) => ({ item, text: w.item[item] })),
  };
  /** One that does not conduct shows that hard and shiny are not the reason. */
  const but = (props: ItemKey[]) => cap(the(all.find((i) => props.includes(i))!));
  const fake: CircuitScene = { ...empty, test: x.fake };
  const pair = x.pair.map((item) => ({ item, text: w.item[item] }));
  const lit = x.pair.findIndex(conducts);
  return {
    kind: "gap",
    prompt: t.prompt,
    answers: [],
    steps: [
      put(x.first),
      put(x.second),
      {
        ask: t.same,
        scene: results,
        do: {
          kind: "pick",
          right: 2,
          options: [
            { text: t.hard, reply: t.hardNo(but(["marble", "cup"])) },
            { text: t.shiny, reply: t.shinyNo(but(["marble", "cup"])) },
            { text: t.metal, reply: "" },
          ],
        },
        say: t.metalWhy,
        after: results,
      },
      {
        ask: t.fake(w.item[x.fake]),
        scene: { ...empty, ready: x.fake },
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: t.fakeOn, reply: t.fakeOnNo },
            { text: t.fakeOff, reply: "" },
          ],
        },
        say: t.fakeWhy,
        after: fake,
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      {
        ask: t.onlyOne,
        scene: { kind: "pair", items: pair },
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: t.size, reply: t.sizeNo },
            { text: t.material, reply: "" },
            { text: t.form, reply: t.formNo },
          ],
        },
        say: t.materialWhy,
        after: { kind: "pair", items: pair },
      },
      {
        ask: t.tapPair,
        scene: { kind: "pair", items: pair },
        do: {
          kind: "spots",
          spots: x.pair.map((item, i) => ({
            id: String(i),
            label: w.item[item],
            reply: t.pairNo(cap(the(item))),
          })),
          right: String(lit),
        },
        say: t.pairWhy,
        after: { kind: "pair", items: pair, shown: true },
      },
      { ask: t.yours },
    ],
  };
}

/** `swap`: the device in the middle of the lesson. `last`: the one the child finds alone. */
export type EnergyOptions = { swap: Exclude<Device, "bulb">; last: Device };

export function energyLesson(lang: Lang, o: EnergyOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.energy;
  const flat: CircuitScene = { kind: "circuit", cell: "flat", device: "bulb" };
  const full: CircuitScene = { ...flat, cell: "good" };
  const swapped: CircuitScene = { ...full, device: o.swap };
  const last: CircuitScene = { ...full, device: o.last };
  const [d, e] = [w.device[o.swap], w.device[o.last]];
  /** What a motor and a buzzer give: one of the two is what this device gives. */
  const into = [w.device.buzzer.into, w.device.motor.into];
  const order = ["cell", "wires", o.swap] as const;
  const chain = (n: number) => ({
    kind: "chain" as const,
    boxes: order.map((part, i) => ({
      role: t.roles[i],
      ...(i < n && { part, text: t.part[part] }),
    })),
  });
  const box = (n: number, ask: string, say: string): SubjectStep => {
    // The right one stands in another place each time.
    const shown = [order[(n + 1) % 3], order[(n + 2) % 3], order[n]];
    if (n === 1) shown.reverse();
    if (n === 2) shown.unshift(shown.pop()!);
    const no = (p: (typeof order)[number]) =>
      p === "cell" || p === "wires" ? t.chainNo[p] : t.chainNo.device(cap(t.part[p]));
    const options: Option[] = shown.map((p) => ({
      text: cap(t.part[p]),
      reply: p === order[n] ? "" : no(p),
    }));
    return {
      ask,
      scene: chain(n),
      do: { kind: "pick", right: shown.findIndex((p) => p === order[n]), options },
      say,
      after: chain(n + 1),
    };
  };
  return {
    kind: "energy",
    prompt: t.prompt,
    answers: [],
    steps: [
      {
        ask: t.missing,
        scene: flat,
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: t.wire, reply: t.wireNo },
            { text: t.fromCell, reply: "" },
            { text: t.bulb, reply: t.bulbNo },
          ],
        },
        say: t.missingWhy,
        after: full,
        note: { after: w.path.model },
      },
      {
        ask: t.guess(d.name),
        scene: full,
        do: {
          kind: "guess",
          run: t.swap,
          options: into.map((x) => ({
            text: cap(x),
            reply: t.result(d.name, d.into, x),
          })),
        },
        say: t.result(d.name, d.into, null),
        note: { always: w.gap.safe },
        after: swapped,
      },
      {
        ask: t.wires,
        scene: swapped,
        do: {
          kind: "pick",
          right: 2,
          options: [
            { text: t.make, reply: t.makeNo },
            { text: t.keep, reply: t.keepNo },
            { text: t.carry, reply: "" },
          ],
        },
        say: t.wiresWhy,
        after: swapped,
      },
      {
        ask: t.tapDevice(e.into),
        scene: last,
        do: {
          kind: "spots",
          right: "device",
          spots: [
            { id: "left", label: w.spot.left, reply: t.tapNo.wire },
            { id: "device", label: cap(w.the(e.name)), reply: "" },
            { id: "right", label: w.spot.right, reply: t.tapNo.wire },
            { id: "cell", label: w.spot.cell, reply: t.tapNo.cell },
          ],
        },
        say: t.tapWhy(e.name, e.into),
        after: last,
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      box(0, t.toy[o.swap], t.firstWhy),
      box(1, t.second(d.name), t.secondWhy(d.name)),
      box(2, t.third, t.thirdWhy[o.swap]),
      { ask: t.yours },
    ],
  };
}
