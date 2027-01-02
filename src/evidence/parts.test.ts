/** The parts of a topic (WP10 follow-up): the founder's scenarios, on made-up answers. */
import { describe, expect, it, vi } from "vitest";
import { computeMastery } from "@/practice/mastery";
import { TOP_LEVEL } from "@/practice/levels";
import { difficultyIn, type EvidenceAnswer, type EvidenceProgress } from "./child";
import { isOwn } from "./classes";
import { overcomeOn, partsOf } from "./parts";

vi.mock("server-only", () => ({}));

type Spec = [right: number, wrong: number, o?: Partial<EvidenceAnswer> & { q?: string }];
/** One entry per round, one day apart: the kind of question, right and wrong. */
function answersOf(rounds: Spec[][], objectiveId = "o1") {
  let n = 0;
  const kinds = new Map<string, string | null>();
  const answers = rounds.flatMap((specs, r) =>
    specs.flatMap(([right, wrong, { q = "add", ...o } = {}]) =>
      Array.from({ length: right + wrong }, (_, i) => {
        const id = `${objectiveId}-${++n}`;
        kinds.set(id, q === "none" ? null : q);
        return {
          id,
          at: new Date(Date.UTC(2027, 1, 1 + r, 10, n)),
          session: `${objectiveId}-s${r}`,
          objectiveId,
          correct: i < right,
          how: "own",
          traced: true,
          unaided: true,
          withdrawn: false,
          mixUpOut: false,
          level: TOP_LEVEL,
          topicId: "t",
          kind: "practice",
          tries: [],
          ...o,
        } as unknown as EvidenceAnswer;
      }),
    ),
  );
  return { answers, kindOf: (a: EvidenceAnswer) => kinds.get(a.id) ?? null };
}
/** The one status of the objective, by the existing rules. */
const rowOf = (answers: EvidenceAnswer[], o: Partial<EvidenceProgress> = {}): EvidenceProgress => {
  const own = answers.filter((a) => a.correct !== null && a.unaided && isOwn(a.how));
  const { level } = computeMastery({
    attempts: own.length,
    sessions: new Set(own.map((a) => a.session)).size,
    recent: own.slice(-10).map((a) => a.correct === true),
    atTopLevel: own.some((a) => a.level === TOP_LEVEL),
  });
  return {
    objectiveId: answers[0].objectiveId!,
    topicId: "t",
    level,
    difficulty: difficultyIn(answers, false),
    ...o,
  } as EvidenceProgress;
};
const read = (rounds: Spec[][], o: { row?: Partial<EvidenceProgress>; alone?: boolean } = {}) => {
  const { answers, kindOf } = answersOf(rounds);
  return partsOf(answers, [rowOf(answers, o.row)], kindOf, o.alone);
};
const says = (xs: ReturnType<typeof partsOf>) =>
  xs.map((p) => [p.kind, p.state, ...(p.only ? [p.only] : [])]);
const helped = { how: "supported" as const, unaided: false };

describe("which part of a topic goes well", () => {
  it("high in total, one part hard: only that part needs attention", () => {
    const parts = read([
      [
        [5, 0],
        [0, 4, { q: "subtract" }],
      ],
      [
        [5, 0],
        [0, 4, { q: "subtract" }],
      ],
    ]);
    expect(says(parts)).toEqual([
      ["add", "well"],
      ["subtract", "needs"],
    ]);
  });

  it("12 of 14 right alone, the difficulty mostly among answers with help: still told, as a part", () => {
    const sub = { q: "subtract" };
    const parts = read([
      [
        [6, 0],
        [0, 1, sub],
        [0, 3, { ...sub, ...helped }],
      ],
      [
        [6, 0],
        [0, 1, sub],
        [1, 3, { ...sub, ...helped }],
        [6, 0, helped],
      ],
    ]);
    const own = parts.flatMap((p) => p.answers).filter((a) => isOwn(a.how));
    expect([own.filter((a) => a.correct).length, own.length]).toEqual([12, 14]);
    expect(says(parts)).toEqual([
      ["add", "well"],
      ["subtract", "needs"],
    ]);
  });

  it("low in several parts: each one is told, none is softened", () => {
    const low = [
      [1, 4],
      [1, 4, { q: "subtract" }],
    ] as Spec[];
    expect(says(read([low, low]))).toEqual([
      ["add", "needs"],
      ["subtract", "needs"],
    ]);
  });

  it("hard only over the kinds together: no kind is blamed, the whole objective is told", () => {
    const both = [
      [0, 2],
      [0, 2, { q: "subtract" }],
    ] as Spec[];
    expect(says(read([both, both]))).toEqual([[null, "needs"]]);
  });

  it("hard before, own work as hard since then: over, with the day", () => {
    const rounds: Spec[][] = [[[1, 4]], [[1, 4]], [[5, 0]], [[5, 0]]];
    const [part] = read(rounds);
    expect(part.state).toBe("well");
    expect(part.overcomeOn).toBeInstanceOf(Date);
    // With help, or on easier questions, it is not over.
    for (const o of [helped, { how: "after_teaching" as const }, { level: 1 }])
      expect(says(read([[[1, 4]], [[1, 4]], [[5, 0, o]], [[5, 0, o]]]))[0][1]).toBe("needs");
  });

  it("over and then hard again is not over; never hard is no recovery", () => {
    const again = answersOf([[[0, 5]], [[0, 5]], [[10, 0]], [[0, 10]], [[0, 10]]]).answers;
    expect(overcomeOn(again)).toBeUndefined();
    expect(overcomeOn(answersOf([[[5, 0]], [[5, 0]]]).answers)).toBeUndefined();
  });

  it("right mostly with help: never told as doing well", () => {
    expect(says(read([[[8, 0, helped]], [[8, 0, helped]]]))).toEqual([["add", "unknown"]]);
    expect(
      says(
        read([
          [
            [1, 0],
            [8, 0, helped],
          ],
          [
            [1, 0],
            [8, 0, helped],
          ],
        ]),
      ),
    ).toEqual([["add", "learning"]]);
  });

  it("one round, good or bad, says nothing yet", () => {
    expect(says(read([[[10, 0]]]))).toEqual([["add", "unknown"]]);
    expect(says(read([[[0, 10]]]))).toEqual([["add", "unknown"]]);
  });

  it("the easier questions go well, the harder ones do not: both are told", () => {
    const rounds: Spec[][] = [
      [
        [5, 0, { level: 1 }],
        [0, 5],
      ],
      [
        [5, 0, { level: 1 }],
        [0, 5],
      ],
    ];
    expect(says(read(rounds))).toEqual([["add", "needs", "harder"]]);
    expect(says(read([[[5, 0, { level: 1 }]], [[5, 0, { level: 1 }]]]))).toEqual([
      ["add", "well", "easier"],
    ]);
  });

  it("records that cannot tell stay unknown, whatever single kinds seem to show", () => {
    const rounds: Spec[][] = [
      [
        [5, 0],
        [0, 4, { q: "subtract" }],
      ],
    ];
    expect(says(read([...rounds, ...rounds], { row: { difficulty: "cannot_tell" } }))).toEqual([
      [null, "unknown"],
    ]);
  });

  it("a withdrawn mark counts for neither side", () => {
    const out = { correct: null, withdrawn: true } as Partial<EvidenceAnswer>;
    expect(
      says(
        read([
          [
            [5, 0],
            [0, 5, out],
          ],
          [
            [5, 0],
            [0, 5, out],
          ],
        ]),
      ),
    ).toEqual([["add", "well"]]);
  });

  it("a topic that is 'can do alone' never has a part that needs teaching", () => {
    const mix = [
      [9, 0],
      [0, 3, { q: "subtract" }],
    ] as Spec[];
    const parts = read([mix, mix], { alone: true, row: { difficulty: "not_established" } });
    expect(says(parts)).toEqual([
      ["add", "well"],
      ["subtract", "learning"],
    ]);
  });

  it("questions without kinds: the objective is the part", () => {
    expect(says(read([[[0, 5, { q: "none" }]], [[0, 5, { q: "none" }]]]))).toEqual([
      [null, "needs"],
    ]);
  });
});
