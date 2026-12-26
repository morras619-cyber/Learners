/**
 * A simple circuit as data, and the one rule that decides whether it works. Every picture and every
 * sentence that says "it lights" or "it stays off" comes from `works`.
 *
 * Source: 2026 ATP Natural Sciences and Technology Grade 6, page 3 (Term 3): "a circuit is a complete,
 * unbroken pathway for electricity"; "a switch can be added to break or complete the circuit pathway";
 * a source of energy, conducting material and a device; "most metals, especially copper, conduct
 * electricity"; "most non-metals, such as plastics, do not conduct electricity". The things to test
 * come from the same page. Grade 5 ATP page 4: energy stored in cells; a circuit transfers electrical
 * energy to where it is needed.
 */
export type Device = "bulb" | "motor" | "buzzer";
export type Material =
  "metal" | "glass" | "ceramic" | "chalk" | "rubber" | "cardboard" | "wood" | "plastic";
export const ITEMS = {
  nail: "metal",
  coin: "metal",
  key: "metal",
  spoon: "metal",
  ruler: "metal",
  marble: "glass",
  cup: "ceramic",
  chalk: "chalk",
  eraser: "rubber",
  card: "cardboard",
  plasticSpoon: "plastic",
  woodKey: "wood",
  cardCoin: "cardboard",
} as const satisfies Record<string, Material>;
export type ItemKey = keyof typeof ITEMS;
/** On this list every metal conducts and nothing else does. */
export const conducts = (item: ItemKey) => ITEMS[item] === "metal";

/** The parts of the drawing, in the order of the path from one end of the cell to the other. */
export type Part = "cell" | "left" | "device" | "right";

export type CircuitScene = {
  kind: "circuit";
  cell: "good" | "flat";
  device: Device;
  /** On the left: a switch. */
  switch?: "open" | "closed";
  /** On the right: a place to test things. "air": nothing in it yet. */
  test?: "air" | ItemKey;
  /** Lying ready beside the circuit, before it goes into the gap. */
  ready?: ItemKey;
  /** Where the path is broken: the left or right wire, or the device loose in its holder. */
  broken?: "left" | "right" | "device";
  /** Both wires come from the same end of the cell. */
  sameEnd?: true;
  /** The yellow path that the child has followed so far. */
  traced?: Part[];
  /** Point at the broken place. */
  point?: true;
};
/** Three small circuits to compare. `shown`: say which ones work. */
export type TrioScene = { kind: "trio"; items: CircuitScene[]; shown?: true };
/** What was tested, and what the bulb did. */
export type ResultsScene = { kind: "results"; items: { item: ItemKey; text: string }[] };
/** Two things that differ in one way only. */
export type PairScene = {
  kind: "pair";
  items: { item: ItemKey; text: string }[];
  shown?: true;
};
/** Who gives, who carries, who uses: boxes with arrows between them. */
export type ChainScene = {
  kind: "chain";
  boxes: { role: string; text?: string; part?: "cell" | "wires" | Device }[];
};

/** Is there an unbroken path from one end of the cell to the other? */
export const joined = (c: CircuitScene): boolean =>
  c.switch !== "open" &&
  !c.broken &&
  !c.sameEnd &&
  (c.test === undefined || (c.test !== "air" && conducts(c.test)));

export const works = (c: CircuitScene): boolean => joined(c) && c.cell === "good";

export const breakAt = (c: CircuitScene): Part | null =>
  c.switch === "open" || c.broken === "left"
    ? "left"
    : c.broken === "device"
      ? "device"
      : c.broken === "right" || (c.test !== undefined && !joined(c))
        ? "right"
        : null;
