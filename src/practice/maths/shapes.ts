/**
 * Space and shape templates: naming 2-D shapes and 3-D objects, their properties, angles,
 * triangles, circles, lines, symmetry, transformations and position.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle, type Rng } from "../numbers";
import { choicesWith, define } from "../template-kit";
import {
  CIRCLE_PARTS,
  LINES,
  SHAPES,
  SOLIDS,
  THINGS,
  type ShapeName,
  type SolidName,
} from "../visuals";
import { MOVE_LOOKS, turnsOf, type ShapeLook } from "../shape-points";
import { firstPart, step } from "./kit";

const shapeList = z.array(z.enum(SHAPES)).min(2);
const solidList = z.array(z.enum(SOLIDS)).min(2);

/** Corners (and straight sides) of each flat shape. A circle has none. */
const SIDES: Record<ShapeName, number> = {
  triangle: 3,
  square: 4,
  rectangle: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
  circle: 0,
  parallelogram: 4,
  rhombus: 4,
  kite: 4,
  trapezium: 4,
  irregularQuadrilateral: 4,
  irregularPentagon: 5,
  irregularHexagon: 6,
  equilateralTriangle: 3,
  isoscelesTriangle: 3,
  scaleneTriangle: 3,
  rightTriangle: 3,
};

/**
 * How the shape is drawn this time. CAPS asks for other sizes, other positions and triangles and
 * rectangles that are shaped differently (Foundation Phase Mathematics, pp. 158, 279, 374). The
 * first level keeps the shape upright.
 */
function lookOf(rng: Rng, shape: ShapeName, upright?: boolean): ShapeLook {
  const look: ShapeLook = {};
  const turn = upright ? 0 : pick(rng, turnsOf(shape));
  if (turn) look.turn = turn;
  if (rng() < 0.4) look.small = true;
  if (shape === "triangle") {
    const like = pick(rng, [
      undefined,
      "scaleneTriangle",
      "isoscelesTriangle",
      "rightTriangle",
    ] as const);
    if (like) look.like = like;
  }
  if (shape === "rectangle" && rng() < 0.5) look.thin = true;
  return look;
}

/** Lines of symmetry of the shapes as we draw them (regular polygons for the plain names). */
const SYMMETRY: Partial<Record<ShapeName, number>> = {
  square: 4,
  rectangle: 2,
  pentagon: 5,
  hexagon: 6,
  octagon: 8,
  rhombus: 2,
  kite: 1,
  parallelogram: 0,
  equilateralTriangle: 3,
  isoscelesTriangle: 1,
  scaleneTriangle: 0,
  irregularQuadrilateral: 0,
};

/** Faces, edges and vertices of the solids with flat faces. */
const POLYHEDRA: Partial<Record<SolidName, [number, number, number]>> = {
  cube: [6, 12, 8],
  rectangularPrism: [6, 12, 8],
  triangularPrism: [5, 9, 6],
  squarePyramid: [5, 8, 5],
  tetrahedron: [4, 6, 4],
};

const ANGLES = ["acute", "right", "obtuse", "straight", "reflex", "revolution"] as const;

export const SHAPE_TEMPLATES = {
  "name-shape": define({
    type: "multiple_choice",
    description: "Name the flat (2-D) shape in the picture.",
    params: z.object({ shapes: shapeList, upright: z.boolean().optional() }),
    easier: (p, level) => ({
      shapes: p.shapes.slice(0, Math.max(2, Math.ceil((p.shapes.length * level) / 3))),
      ...(level === 1 && { upright: true }),
    }),
    generate: ({ shapes, upright }, rng, m) => {
      const shape = pick(rng, shapes);
      const answer = m.mq.shapeName[shape];
      return {
        type: "multiple_choice",
        prompt: m.mq.whatShape,
        choices: choicesWith(
          rng,
          answer,
          shapes.map((s) => m.mq.shapeName[s]),
        ),
        answer,
        visual: { kind: "shape", shape, ...lookOf(rng, shape, upright) },
        workedStep: m.mq.shapeStep(answer, f(SIDES[shape])),
        facts: {
          kind: "steps",
          steps: [step(m.mq.countSides), step(m.mq.shapeStep(answer, f(SIDES[shape])))],
        },
      };
    },
  }),

  "count-sides": define({
    type: "numeric",
    description: "How many sides (or corners) does the shape have?",
    params: z.object({
      shapes: shapeList,
      ask: z.array(z.enum(["sides", "corners"])).min(1),
      upright: z.boolean().optional(),
    }),
    easier: (p, level) => ({ ...p, ...(level === 1 && { upright: true }) }),
    generate: ({ shapes, ask, upright }, rng, m) => {
      const usable = shapes.filter((s) => s !== "circle");
      const shape = pick(rng, usable.length ? usable : ["triangle" as const]);
      const what = pick(rng, ask);
      return {
        type: "numeric",
        prompt: what === "sides" ? m.mq.howManySides : m.mq.howManyCorners,
        answer: SIDES[shape],
        visual: { kind: "shape", shape, ...lookOf(rng, shape, upright) },
        workedStep: m.mq.shapeStep(m.mq.shapeName[shape], f(SIDES[shape])),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.countSides),
            step(m.mq.shapeStep(m.mq.shapeName[shape], f(SIDES[shape]))),
          ],
        },
      };
    },
  }),

  symmetry: define({
    type: "numeric",
    description: "How many lines of symmetry does the shape have?",
    params: z.object({ shapes: shapeList, upright: z.boolean().optional() }),
    easier: (p, level) => ({ ...p, ...(level === 1 && { upright: true }) }),
    generate: ({ shapes, upright }, rng, m) => {
      const known = shapes.filter((s) => SYMMETRY[s] !== undefined);
      const shape = pick(rng, known.length ? known : ["square" as const]);
      const n = SYMMETRY[shape] ?? 0;
      return {
        type: "numeric",
        prompt: m.mq.linesOfSymmetry,
        answer: n,
        visual: { kind: "shape", shape, ...lookOf(rng, shape, upright) },
        workedStep: m.mq.symmetryStep(m.mq.shapeName[shape], f(n)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.foldIdea), step(m.mq.symmetryStep(m.mq.shapeName[shape], f(n)))],
        },
      };
    },
  }),

  "name-solid": define({
    type: "multiple_choice",
    description: "Name the 3-D object in the picture.",
    params: z.object({ solids: solidList }),
    generate: ({ solids }, rng, m) => {
      const solid = pick(rng, solids);
      const answer = m.mq.solidName[solid];
      return {
        type: "multiple_choice",
        prompt: m.mq.whatSolid,
        choices: choicesWith(
          rng,
          answer,
          solids.map((s) => m.mq.solidName[s]),
        ),
        answer,
        visual: { kind: "solid", solid },
        workedStep: m.mq.solidStep(answer, m.mq.solidHint[solid]),
        facts: { kind: "steps", steps: [step(m.mq.solidStep(answer, m.mq.solidHint[solid]))] },
      };
    },
  }),

  "solid-properties": define({
    type: "numeric",
    description: "How many faces, edges or vertices does the 3-D object have?",
    params: z.object({
      solids: solidList,
      ask: z.array(z.enum(["faces", "edges", "vertices"])).min(1),
    }),
    easier: (p) => ({
      ...p,
      ask: p.ask.includes("faces") ? (["faces"] as ("faces" | "edges" | "vertices")[]) : p.ask,
    }),
    generate: ({ solids, ask }, rng, m) => {
      const usable = solids.filter((s) => POLYHEDRA[s]);
      const solid = pick(rng, usable.length ? usable : ["cube" as const]);
      const what = pick(rng, ask);
      const [faces, edges, vertices] = POLYHEDRA[solid] ?? [6, 12, 8];
      const answer = what === "faces" ? faces : what === "edges" ? edges : vertices;
      return {
        type: "numeric",
        prompt: m.mq.howManyParts(what, m.mq.solidName[solid]),
        answer,
        visual: { kind: "solid", solid },
        workedStep: m.mq.solidCountStep(m.mq.solidName[solid], f(faces), f(edges), f(vertices)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.partMeaning(what)),
            step(m.mq.solidCountStep(m.mq.solidName[solid], f(faces), f(edges), f(vertices))),
          ],
        },
      };
    },
  }),

  "angle-type": define({
    type: "multiple_choice",
    description: "Name the kind of angle: acute, right, obtuse, straight, reflex, revolution.",
    params: z.object({ kinds: z.array(z.enum(ANGLES)).min(2), showDegrees: z.boolean() }),
    easier: (p, level) => ({
      ...p,
      kinds: p.kinds.slice(0, Math.max(2, Math.ceil((p.kinds.length * level) / 3))),
    }),
    generate: ({ kinds, showDegrees }, rng, m) => {
      const kind = pick(rng, kinds);
      const degrees =
        kind === "acute"
          ? 10 * randomInt(rng, 2, 8)
          : kind === "right"
            ? 90
            : kind === "obtuse"
              ? 10 * randomInt(rng, 10, 17)
              : kind === "straight"
                ? 180
                : kind === "reflex"
                  ? 10 * randomInt(rng, 20, 34)
                  : 360;
      const answer = m.mq.angleName[kind];
      const rule = (showDegrees ? m.mq.angleRule : m.mq.angleRuleWords)[kind];
      return {
        type: "multiple_choice",
        prompt: showDegrees ? m.mq.whatAngleDegrees(f(degrees)) : m.mq.whatAngle,
        choices: choicesWith(
          rng,
          answer,
          kinds.map((k) => m.mq.angleName[k]),
        ),
        answer,
        visual: { kind: "angle", degrees },
        // Without degrees (Grades 4-6 compare angles with a right angle; degrees come in
        // Grade 7), the rule is worded without any degree sizes.
        workedStep: m.mq.angleStep(answer, rule),
        facts: {
          kind: "steps",
          steps: [
            step(showDegrees ? m.mq.compareRightAngle : m.mq.compareRightAngleWords),
            step(m.mq.angleStep(answer, rule)),
          ],
        },
      };
    },
  }),

  "triangle-type": define({
    type: "multiple_choice",
    description: "Name a triangle from its sides or its angles.",
    params: z.object({ by: z.array(z.enum(["sides", "angles"])).min(1) }),
    generate: ({ by }, rng, m) => {
      const how = pick(rng, by);
      if (how === "sides") {
        const kind = pick(rng, [
          "equilateralTriangle",
          "isoscelesTriangle",
          "scaleneTriangle",
        ] as const);
        const a = randomInt(rng, 3, 9);
        const b = a + randomInt(rng, 1, 3);
        const sides =
          kind === "equilateralTriangle"
            ? [a, a, a]
            : kind === "isoscelesTriangle"
              ? [b, b, a]
              : [a, b, b + 1];
        const answer = m.mq.shapeName[kind];
        return {
          type: "multiple_choice",
          prompt: m.mq.triangleSides(sides.map((s) => `${f(s)} cm`).join(", ")),
          choices: shuffle(rng, [
            m.mq.shapeName.equilateralTriangle,
            m.mq.shapeName.isoscelesTriangle,
            m.mq.shapeName.scaleneTriangle,
          ]),
          answer,
          workedStep:
            m.mq.triangleSideRule[
              kind === "equilateralTriangle" ? 0 : kind === "isoscelesTriangle" ? 1 : 2
            ],
          facts: {
            kind: "steps",
            steps: [
              step(
                m.mq.triangleSideRule[
                  kind === "equilateralTriangle" ? 0 : kind === "isoscelesTriangle" ? 1 : 2
                ],
              ),
            ],
          },
        };
      }
      const kind = pick(rng, ["acute", "right", "obtuse"] as const);
      let angles: number[];
      if (kind === "right") {
        const a = 5 * randomInt(rng, 2, 16);
        angles = [90, a, 90 - a];
      } else if (kind === "obtuse") {
        const big = 5 * randomInt(rng, 19, 28);
        const a = 5 * randomInt(rng, 1, (180 - big) / 5 - 1);
        angles = [big, a, 180 - big - a];
      } else {
        // Every angle below 90°.
        const a = 5 * randomInt(rng, 8, 17);
        const b = 5 * randomInt(rng, Math.ceil((95 - a) / 5), 17);
        angles = [a, b, 180 - a - b];
      }
      angles = shuffle(rng, angles);
      const answer = m.mq.triangleByAngle[kind];
      return {
        type: "multiple_choice",
        prompt: m.mq.triangleAngles(angles.map((x) => `${f(x)}°`).join(", ")),
        choices: shuffle(rng, [
          m.mq.triangleByAngle.acute,
          m.mq.triangleByAngle.right,
          m.mq.triangleByAngle.obtuse,
        ]),
        answer,
        workedStep: m.mq.triangleAngleRule[kind],
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.biggestAngle(`${f(Math.max(...angles))}°`)),
            step(m.mq.triangleAngleRule[kind]),
          ],
        },
      };
    },
  }),

  "unknown-angle": define({
    type: "numeric",
    description:
      "Find an unknown angle: in a triangle (180°), on a straight line (180°), around a point (360°).",
    params: z.object({ kinds: z.array(z.enum(["triangle", "straight", "point"])).min(1) }),
    generate: ({ kinds }, rng, m) => {
      const kind = pick(rng, kinds);
      const total = kind === "point" ? 360 : 180;
      const parts = kind === "straight" ? 2 : 3;
      const known = Array.from(
        { length: parts - 1 },
        () => 5 * randomInt(rng, 4, kind === "point" ? 30 : 12),
      );
      let answer = total - known.reduce((s, x) => s + x, 0);
      if (answer <= 0) {
        known[0] = 40;
        answer = total - known.reduce((s, x) => s + x, 0);
      }
      const work = `${f(total)}° − ${known.map((k) => `${f(k)}°`).join(" − ")} = ${f(answer)}°`;
      return {
        type: "numeric",
        prompt: m.mq.unknownAngle(kind, known.map((k) => `${f(k)}°`).join(m.mq.and)),
        answer,
        workedStep: m.mq.angleSumStep(work),
        facts: {
          kind: "steps",
          steps: [step(m.mq.angleSum(kind)), step(m.mq.angleSumStep(work), work)],
        },
      };
    },
  }),

  // Grade 7 (CAPS SP 2011 p.46-47): "simple geometric problems to find unknown sides in
  // equilateral and isosceles triangles, and unknown sides and angles in quadrilaterals",
  // using known properties. Angle sums of triangles and angles on a line are Grade 8.
  "shape-property-problem": define({
    type: "numeric",
    description:
      "Find an unknown side or angle from a shape's properties (equilateral, isosceles, kite, rhombus, rectangle, square).",
    params: z.object({
      kinds: z
        .array(
          z.enum([
            "equilateralSide",
            "isoscelesSide",
            "kiteSide",
            "rhombusSide",
            "rectangleSide",
            "squareAngle",
          ]),
        )
        .min(1),
    }),
    generate: ({ kinds }, rng, m) => {
      const kind = pick(rng, kinds);
      const a = randomInt(rng, 3, 12);
      // An isosceles triangle with equal sides a and base b needs b < 2a, or it is flat or
      // impossible (audit 11 Dec 2026).
      const bMax = kind === "isoscelesSide" ? Math.min(12, 2 * a - 1) : 12;
      let b = randomInt(rng, 3, bMax);
      if (b === a) b = b + 1 <= bMax ? b + 1 : b - 1;
      const answer = kind === "kiteSide" ? b : kind === "squareAngle" ? 90 : a;
      const work = kind === "squareAngle" ? `${f(answer)}°` : `${f(answer)} cm`;
      return {
        type: "numeric",
        prompt: m.mq.shapeProblem(kind, f(a), f(b)),
        answer,
        workedStep: `${m.mq.shapeProblemRule(kind)} ${m.mq.shapeProblemStep(work)}`,
        facts: {
          kind: "steps",
          steps: [step(m.mq.shapeProblemRule(kind)), step(m.mq.shapeProblemStep(work), work)],
        },
      };
    },
  }),

  "circle-part": define({
    type: "multiple_choice",
    description:
      "Name the marked part of a circle (centre, radius, diameter, circumference, chord).",
    params: z.object({ parts: z.array(z.enum(CIRCLE_PARTS)).min(2) }),
    generate: ({ parts }, rng, m) => {
      const part = pick(rng, parts);
      const turn = pick(rng, [0, 50, 100, 150]);
      const answer = m.mq.circlePart[part];
      return {
        type: "multiple_choice",
        prompt: m.mq.whatCirclePart,
        choices: choicesWith(
          rng,
          answer,
          parts.map((p) => m.mq.circlePart[p]),
        ),
        answer,
        visual: {
          kind: "circle",
          part,
          ...(turn && ["radius", "diameter", "chord"].includes(part) && { turn }),
        },
        workedStep: m.mq.circlePartRule[part],
        facts: { kind: "steps", steps: [step(m.mq.circlePartRule[part])] },
      };
    },
  }),

  "name-lines": define({
    type: "multiple_choice",
    description: "Name the lines: parallel, perpendicular, line segment, ray, line.",
    params: z.object({ lines: z.array(z.enum(LINES)).min(2) }),
    generate: ({ lines }, rng, m) => {
      const l = pick(rng, lines);
      const turn = pick(rng, [0, 30, 60, 90, 135]);
      const answer = m.mq.lineName[l];
      return {
        type: "multiple_choice",
        prompt: m.mq.whatLines,
        choices: choicesWith(
          rng,
          answer,
          lines.map((x) => m.mq.lineName[x]),
        ),
        answer,
        visual: { kind: "lines", lines: l, ...(turn && { turn }) },
        workedStep: m.mq.lineRule[l],
        facts: { kind: "steps", steps: [step(m.mq.lineRule[l])] },
      };
    },
  }),

  transformation: define({
    type: "multiple_choice",
    description: "Which move: slide (translation), flip (reflection) or turn (rotation)?",
    params: z.object({}),
    generate: (_, rng, m) => {
      const move = pick(rng, ["translation", "reflection", "rotation"] as const);
      const look = randomInt(rng, 0, MOVE_LOOKS - 1);
      return {
        type: "multiple_choice",
        prompt: m.mq.whichMove,
        choices: [m.mq.moveName.translation, m.mq.moveName.reflection, m.mq.moveName.rotation],
        answer: m.mq.moveName[move],
        visual: { kind: "transform", move, ...(look && { look }) },
        workedStep: m.mq.moveRule[move],
        facts: { kind: "steps", steps: [step(m.mq.moveRule[move])] },
      };
    },
  }),

  enlargement: define({
    type: "numeric",
    description: "A rectangle is made bigger or smaller by a scale factor: how long is a side now?",
    params: z.object({
      factors: z.array(z.number().int().min(2).max(10)).min(1),
      reduce: z.boolean(),
    }),
    easier: (p, level) => ({ factors: firstPart(p.factors, level), reduce: false }),
    generate: ({ factors, reduce }, rng, m) => {
      const k = pick(rng, factors);
      const smaller = reduce && rng() < 0.5;
      const [l, b] = [randomInt(rng, 2, 12), randomInt(rng, 2, 12)];
      const [L, B] = smaller ? [l * k, b * k] : [l, b];
      const answer = smaller ? l : l * k;
      return {
        type: "numeric",
        prompt: smaller ? m.mq.reduceBy(f(L), f(B), f(k)) : m.mq.enlargeBy(f(L), f(B), f(k)),
        answer,
        visual: { kind: "shape", shape: "rectangle", sideLabels: [`${f(L)} cm`, `${f(B)} cm`] },
        workedStep: m.mq.scaleStep(
          smaller ? `${f(L)} ÷ ${f(k)} = ${f(answer)}` : `${f(L)} × ${f(k)} = ${f(answer)}`,
        ),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.scaleIdea),
            step(
              m.mq.scaleStep(
                smaller ? `${f(L)} ÷ ${f(k)} = ${f(answer)}` : `${f(L)} × ${f(k)} = ${f(answer)}`,
              ),
            ),
          ],
        },
      };
    },
  }),

  position: define({
    type: "multiple_choice",
    description:
      "Position words: which picture is just left / right of another (answers are pictures).",
    params: z.object({ count: z.number().int().min(3).max(6) }),
    easier: (p) => ({ count: Math.min(p.count, 4) }),
    generate: ({ count }, rng, m) => {
      const things = shuffle(rng, THINGS).slice(0, count);
      const left = rng() < 0.5;
      const i = left ? randomInt(rng, 1, count - 1) : randomInt(rng, 0, count - 2);
      const answerThing = things[left ? i - 1 : i + 1];
      const emoji = (t: (typeof THINGS)[number]) => m.mq.thingEmoji[t];
      return {
        type: "multiple_choice",
        prompt: left ? m.mq.justLeftOf(emoji(things[i])) : m.mq.justRightOf(emoji(things[i])),
        choices: choicesWith(
          rng,
          emoji(answerThing),
          things.filter((t) => t !== things[i]).map(emoji),
        ),
        answer: emoji(answerThing),
        visual: { kind: "row", things },
        workedStep: m.mq.positionStep(emoji(things[i]), left, emoji(answerThing)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.findIt(emoji(things[i]))),
            step(m.mq.positionStep(emoji(things[i]), left, emoji(answerThing))),
          ],
        },
      };
    },
  }),
} as const;
