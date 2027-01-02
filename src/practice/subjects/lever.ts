/**
 * Levers as data (DRAFT), Grade 7 Technology. Whether a load lifts is worked out here, never written
 * by hand. Weights are counted in bricks, and nobody has to calculate with moments.
 *
 * 2023/24 ATP Technology Grade 7, page 1 (Term 1, weeks 2 and 3): "Levers – mechanical advantage:
 * simple quantitative treatment – no calculations using moments", "Examine the relationship between
 * load, effort and their distances from the pivot", and first-, second- and third-class levers with
 * their characteristics. The tools shown are our own examples: a teacher must check them.
 */

export type LeverPart = "pivot" | "load" | "effort";
/** The plank has this many equal pieces: the load is at 0, the effort at the other end. */
export const PLANK = 8;

export type LeverScene = {
  kind: "lever";
  names: Record<LeverPart, string>;
  /** Weight of the load, and the effort as strong as this many bricks. */
  load: number;
  effort: number;
  /** Pieces between the load and the pivot. Without one the plank lies flat on the ground. */
  pivot?: number;
  /** The bricks have been let go: the plank turns, or hangs level, if the effort is enough. */
  tried?: true;
  /** How far the two ends move, in cm, when somebody pushes; "?" is asked about. */
  moved?: { effort: string; load: string };
};
/** Three levers with the same load, drawn flat, to compare. */
export type LeversScene = {
  kind: "levers";
  names: Record<LeverPart, string>;
  load: number;
  items: { pivot: number; mirrored?: true }[];
};
export type ToolName = "crowbar" | "press" | "tongs" | "broom" | "suitcase";
export type ToolScene = {
  kind: "tool";
  tool: ToolName;
  names: Record<LeverPart, string>;
  /** The places that have their name already. */
  named: LeverPart[];
};
/** A stick with three places, as far from each other: put the parts in. */
export type BuildScene = {
  kind: "build";
  names: Record<LeverPart, string>;
  places: (LeverPart | null)[];
  load?: number;
  effort?: number;
};
export type LeverScenes = LeverScene | LeversScene | ToolScene | BuildScene;

/**
 * The smallest effort that holds the load up: the load, times its distance, shared over the effort's
 * distance. With exactly this effort the plank balances; only a little more makes the load go up.
 */
export const needed = (load: number, toLoad: number, toEffort: number) =>
  (load * toLoad) / toEffort;
/** What the plank does by itself: the load stays down, it hangs level, or the load goes up. */
export function tiltOf(s: LeverScene): "down" | "level" | "up" {
  if (s.pivot === undefined || !s.tried) return "down";
  // Somebody pushes the end of the effort down.
  if (s.moved) return "up";
  const more = s.effort - needed(s.load, s.pivot, PLANK - s.pivot);
  return more < 0 ? "down" : more === 0 ? "level" : "up";
}
/** The same for a stick that turns at place 1. */
export const neededOn = (places: BuildScene["places"], load: number) =>
  needed(load, places.indexOf("load"), places.indexOf("effort"));
/** What sits between the other two: it decides the class. */
export const MIDDLE: Record<ToolName, LeverPart> = {
  crowbar: "pivot",
  press: "load",
  tongs: "effort",
  broom: "effort",
  suitcase: "load",
};
export const CLASSES: LeverPart[] = ["pivot", "load", "effort"];
