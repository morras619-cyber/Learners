/**
 * Subject lessons (DRAFT, 26 December 2026): "Show me how" for the subjects outside maths and
 * languages, where the child DOES the thing the subject is about: runs a circuit, reads a map.
 *
 * A lesson is a list of steps. Each step has a picture that is data (`Scene`), one thing to decide
 * or do (`Do`), and what the picture looks like afterwards. What a picture shows (is the bulb on? which
 * block is this? how many km?) is always worked out from that data by code, never written by hand.
 *
 * Nothing a child taps here is marked, counted, sent or stored. Opening the lesson makes the question
 * a helped one, exactly as for the other lessons (src/practice/words/open.ts).
 */
import type { CircuitScene, ChainScene, PairScene, ResultsScene, TrioScene } from "./circuit";
import type { FoodScene } from "./food";
import type { HistoryScene } from "./history";
import type { LeverScenes } from "./lever";
import type { MoneyScene } from "./money";
import type { RoseScene, TownScene } from "./town";
import type { ScaleScene } from "./scale";

export type Lang = "en" | "af";

export type Scene =
  | CircuitScene
  | TrioScene
  | ChainScene
  | PairScene
  | ResultsScene
  | TownScene
  | RoseScene
  | ScaleScene
  | HistoryScene
  | MoneyScene
  | LeverScenes
  | FoodScene;

/** `reply`: for a wrong choice, what to look at; for a guess, what is said after it was tried. */
export type Option = { text: string; reply: string };
/** A place in the picture that can be tapped. `label` is read out; it never says which is right. */
export type Spot = { id: string; label: string; reply: string };

export type Do =
  /** Say first what you think will happen, then make it happen. No guess is called wrong. */
  | { kind: "guess"; options: Option[]; run: string }
  | { kind: "pick"; options: Option[]; right: number }
  | { kind: "spots"; spots: Spot[]; right: string }
  /** Several places one after the other; the picture and the words follow the child. */
  | { kind: "trace"; spots: Spot[]; frames: { tap: string; scene: Scene; say: string }[] }
  /** Move over the map block by block with N, E, S and W. */
  | {
      kind: "walk";
      goal: string;
      buttons: { dir: "N" | "E" | "S" | "W"; letter: string; label: string }[];
      /** What is said on arriving in a block. */
      at: Record<string, string>;
      edge: string;
    };

export type SubjectStep = {
  /** What to do. In the last step (no `do`): the line that goes back to the child's question. */
  ask: string;
  scene?: Scene;
  do?: Do;
  /** Said when it is done: why. */
  say?: string;
  after?: Scene;
  /**
   * One small line under the picture: what the model leaves out, or how to stay safe. `after`: only
   * once there is something to see.
   */
  note?: { always?: string; after?: string };
  /** The child does this one alone, on something new. */
  alone?: true;
};

export type SubjectKind =
  | "path"
  | "gap"
  | "energy"
  | "grid"
  | "compass"
  | "scale"
  | "timeline"
  | "source"
  | "compare"
  | "budget"
  | "lever"
  | "leverClass"
  | "food";

export type SubjectLesson = {
  kind: SubjectKind;
  /** The example's question. */
  prompt: string;
  steps: SubjectStep[];
  /** A really different way: another picture and another thing to do, not other words. */
  another?: SubjectStep[];
  /** What the child finds in it (a block, a direction, a distance): never the child's own answer. */
  answers: string[];
};
