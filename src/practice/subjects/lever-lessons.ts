/**
 * Technology Grade 7: levers (DRAFT). `leverLesson`: the child tries a small effort, moves the pivot
 * until the plank balances, works out load ÷ effort, and meets a pivot that makes it harder; the second way
 * looks at how far the two ends move. `leverClassLesson`: the child finds the pivot, the load and the
 * effort in real tools and looks what is in the middle; the second way builds a lever.
 */
import {
  CLASSES,
  MIDDLE,
  needed,
  neededOn,
  PLANK,
  tiltOf,
  type BuildScene,
  type LeverPart,
  type LeverScene,
  type LeversScene,
  type ToolName,
  type ToolScene,
} from "./lever";
import { pick } from "./pick";
import type { Lang, SubjectLesson } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

export type LeverOptions = {
  load: number;
  /** The load of the lever with its pivot at the wrong side. */
  light: number;
  /** How far the long side goes down, in cm. */
  cm: number;
  own: LeversScene["items"];
  /** Where the right button stands, step by step. */
  turns: number[];
};
/** The pivot close to the effort, at the start; then close to the load; then on the other side. */
const [START, NEAR, FAR] = [5, 2, 6];

export function leverLesson(lang: Lang, o: LeverOptions): SubjectLesson {
  const w = (lang === "af" ? AF : EN).lever;
  const effort = needed(o.load, NEAR, PLANK - NEAR);
  const lever = (more: Partial<LeverScene> = {}): LeverScene => ({
    kind: "lever",
    names: w.names,
    load: o.load,
    effort,
    ...more,
  });
  const first = lever({ pivot: START });
  const rose = tiltOf({ ...first, tried: true }) === "up";
  const why = rose ? w.up : w.down;
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
  const ratio = o.load / effort;
  const big = needed(o.light, FAR, PLANK - FAR);
  const turned = (n: number) => lever({ load: o.light, effort: n, pivot: FAR });
  const own: LeversScene = { kind: "levers", names: w.names, load: o.load, items: o.own };
  const forces = o.own.map((x) => needed(o.load, x.pivot, PLANK - x.pivot));
  const best = forces.indexOf(Math.min(...forces));
  const less = (o.cm * NEAR) / (PLANK - NEAR);
  const more = (less * FAR) / (PLANK - FAR);
  const cm = (n: number) => `${n} cm`;

  return {
    kind: "lever",
    prompt: w.prompt,
    answers: [],
    steps: [
      {
        ask: w.try(w.bricks(o.load), w.bricks(effort)),
        scene: first,
        do: {
          kind: "guess",
          run: w.run,
          options: [
            { text: w.lifts, reply: rose ? w.guessed(why) : w.look(why) },
            { text: w.stays, reply: rose ? w.look(why) : w.guessed(why) },
          ],
        },
        say: cap(why),
        after: lever({ pivot: START, tried: true }),
        note: { always: w.model },
      },
      {
        ask: w.move(w.bricks(effort)),
        scene: lever(),
        do: {
          kind: "spots",
          right: String(NEAR),
          spots: [2, 4, 6].map((p) => ({
            id: String(p),
            label: w.place(p, PLANK - p),
            reply: p === NEAR ? "" : p * 2 === PLANK ? w.moveEven : w.moveShort,
          })),
        },
        say: w.moveYes(String(effort), String(o.load)),
        after: lever({ pivot: NEAR, tried: true }),
      },
      {
        ask: w.divide(o.load, effort),
        scene: lever({ pivot: NEAR, tried: true }),
        do: pick(
          String(ratio),
          [
            { text: String(o.load - effort), reply: w.minus },
            { text: String(o.load + effort), reply: w.plus },
          ],
          o.turns[0],
        ),
        say: w.divided(`${o.load} ÷ ${effort} = ${ratio}`),
        after: lever({ pivot: NEAR, tried: true }),
      },
      {
        ask: w.turn(w.bricks(o.light)),
        scene: turned(0),
        do: pick(
          w.bricks(big),
          [
            { text: w.bricks(1), reply: w.turnShort },
            { text: w.bricks(o.light), reply: w.turnEven },
          ],
          o.turns[1],
        ),
        say: w.turnYes(`${o.light} ÷ ${big}`),
        after: { ...turned(big), tried: true },
      },
      {
        ask: w.own,
        scene: own,
        do: {
          kind: "spots",
          right: String(best),
          spots: o.own.map((x, i) => ({
            id: String(i),
            label: w.lever(i + 1),
            reply: i === best ? "" : x.pivot * 2 === PLANK ? w.ownEven : w.ownShort,
          })),
        },
        say: w.ownYes,
        after: own,
        note: { always: w.same },
        alone: true,
      },
      { ask: w.yours },
    ],
    another: [
      {
        ask: w.way(cm(o.cm)),
        scene: lever({ pivot: NEAR, tried: true, moved: { effort: cm(o.cm), load: "?" } }),
        do: pick(
          cm(less),
          [
            { text: cm(o.cm), reply: w.waySame },
            { text: cm(o.cm * 3), reply: w.wayLong },
          ],
          o.turns[2],
        ),
        say: w.wayYes(cm(less)),
        after: lever({ pivot: NEAR, tried: true, moved: { effort: cm(o.cm), load: cm(less) } }),
      },
      {
        ask: w.far(cm(less)),
        scene: {
          ...turned(big),
          tried: true,
          moved: { effort: cm(less), load: "?" },
        },
        do: pick(
          w.more(cm(less)),
          [
            { text: w.less(cm(less)), reply: w.farNo },
            { text: w.also(cm(less)), reply: w.waySame },
          ],
          o.turns[3],
        ),
        say: w.farYes(cm(more)),
        after: { ...turned(big), tried: true, moved: { effort: cm(less), load: cm(more) } },
      },
      { ask: w.yours },
    ],
  };
}

/**
 * The tool to do alone: never one of the class that the child's own question asks for. "count" is for
 * a question with the names of the classes as its options: there the lesson only numbers the first
 * two and leaves the third to the child.
 */
export type LeverAlone = "broom" | "suitcase" | "count";
export function leverClassLesson(lang: Lang, alone: LeverAlone): SubjectLesson {
  const all = (lang === "af" ? AF : EN).lever;
  const w = all.kinds;
  const tool = (name: ToolName, named: LeverPart[] = CLASSES): ToolScene => ({
    kind: "tool",
    tool: name,
    names: all.names,
    named,
  });
  const counted = alone === "count" ? w.count : undefined;
  const middle = (name: "press" | "tongs") => ({
    ask: w[name].ask,
    scene: tool(name, []),
    do: {
      kind: "pick" as const,
      right: CLASSES.indexOf(MIDDLE[name]),
      options: CLASSES.map((p) => ({
        text: w.the[p],
        reply: p === MIDDLE[name] ? "" : w[name].at[p],
      })),
    },
    say: counted?.[name] ?? w[name].yes,
    after: tool(name),
  });
  const build = (places: BuildScene["places"], more: Partial<BuildScene> = {}): BuildScene => ({
    kind: "build",
    names: all.names,
    places,
    ...more,
  });
  const own = alone === "count" ? "suitcase" : alone;
  const third: LeverPart[] = ["pivot", "effort", "load"];
  const second: LeverPart[] = ["pivot", "load", "effort"];
  const LOAD = 4;
  const efforts = [LOAD / 2, LOAD, LOAD * 2];
  const force = (places: LeverPart[], order: number[], ask: string, no: string, yes: string) => {
    const right = neededOn(places, LOAD);
    return {
      ask,
      scene: build(places, { load: LOAD }),
      do: {
        kind: "pick" as const,
        right: order.map((i) => efforts[i]).indexOf(right),
        options: order.map((i) => ({
          text: all.bricks(efforts[i]),
          reply: efforts[i] === right ? "" : no,
        })),
      },
      say: yes,
      after: build(places, { load: LOAD, effort: right }),
    };
  };
  return {
    kind: "leverClass",
    prompt: w.prompt,
    answers: [],
    steps: [
      {
        ask: w.find,
        scene: tool("crowbar", []),
        do: {
          kind: "trace",
          spots: (["load", "pivot", "effort"] as const).map((p) => ({
            id: p,
            label: w.crowbar[p],
            reply: w.notHere,
          })),
          frames: CLASSES.map((p, i) => ({
            tap: p,
            scene: tool("crowbar", CLASSES.slice(0, i + 1)),
            say: (p === "effort" && counted?.crowbar) || w.found[p],
          })),
        },
      },
      middle("press"),
      middle("tongs"),
      {
        ask: counted?.ask ?? w[own].ask,
        scene: tool(own, []),
        do: {
          kind: "pick",
          right: CLASSES.indexOf(MIDDLE[own]),
          options: CLASSES.map((p) => ({
            text: counted ? w.the[p] : w.classes[p],
            reply: p === MIDDLE[own] ? "" : (counted?.at ?? w.then)[p],
          })),
        },
        say: w[own].yes,
        after: tool(own),
        alone: true,
      },
      { ask: w.yours },
    ],
    another: [
      {
        ask: counted?.build ?? w.build,
        scene: build([null, null, null]),
        do: {
          kind: "spots",
          right: String(third.indexOf("effort")),
          spots: third.map((p, i) => ({
            id: String(i),
            label: w.spot(i + 1),
            reply: p === "effort" ? "" : w.buildNo,
          })),
        },
        say: w.buildYes,
        after: build(third),
      },
      force(third, [1, 0, 2], w.strong(all.bricks(LOAD)), w.weak, w.strongYes),
      force(second, [2, 0, 1], w.swap, w.swapNo, w.swapYes),
      { ask: w.yours },
    ],
  };
}
