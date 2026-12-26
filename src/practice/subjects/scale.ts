/**
 * A distance on a map and its scale, as data. Every number of kilometres is worked out here.
 *
 * Sources: 2023-24 ATP Social Sciences Grade 6, page 1 (Term 1, weeks 7 and 8): line scales, word
 * scales, measuring straight-line distances between cities on a map; Grade 7, page 1 (weeks 6 to 9):
 * calculating distances on maps, direct and indirect (string and a line scale). CAPS Social Sciences
 * Grades 4-6 (2011), page 34: "use word and line scales only".
 */
export type ScaleScene = {
  kind: "scale";
  /** Whole centimetres along the line, stretch by stretch: one stretch is a straight line. */
  stretches: number[];
  /** What 1 cm stands for. */
  per: number;
  unit: "km";
  names: [string, string];
  /** The centimetres counted so far. */
  counted?: number;
  /** The line scale under the map, this many centimetres long. */
  bar?: number;
  /** A strip of paper with marks: on the map, or already lying on the line scale. */
  strip?: { on: "map" | "bar"; marks: 0 | 1 | 2 };
  /** No numbers on the line yet: only the real distance is known. */
  real?: number;
  /** The number of centimetres is written next to the line. */
  cm?: true;
};
export const cmOf = (s: Pick<ScaleScene, "stretches">) => s.stretches.reduce((a, b) => a + b, 0);
export const realOf = (s: Pick<ScaleScene, "stretches" | "per">) => cmOf(s) * s.per;
