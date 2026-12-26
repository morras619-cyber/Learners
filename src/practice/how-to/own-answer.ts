/** Does an example show the child's own answer? Then other numbers must be picked. */
import type { Visual } from "../visuals";
import { pictureOf, type DoStep, type Pic } from "./act";
import { printedOn } from "./draw";
import { numbersIn, type HowTo, type Own } from "./kit";

const plain = (t: string) => t.replace(/\u00a0/g, " ");

/** Every number and text a picture prints. */
export function printedIn(scene: Pic): string[] {
  switch (scene.kind) {
    case "drawn":
      return printedOn(scene);
    case "clock":
      return scene.rim.map((x) => String(x.n));
    case "parts":
      return [scene.total, scene.part, ...(scene.open ? [] : [scene.total - scene.part])].map(
        String,
      );
    case "joined":
      return scene.parts.map((x) => x.label);
    case "plates": {
      const { said = 0, size, total } = scene;
      return [...Array.from({ length: said }, (_, i) => String((i + 1) * size)), total ?? ""];
    }
    case "dots": {
      const { mark, rows } = scene;
      if (mark?.on === "row") return [mark.text];
      const by = (mark?.on === "rows" && mark.by) || 0;
      return by ? Array.from({ length: rows }, (_, i) => String((i + 1) * by)) : [];
    }
    case "graph":
    case "picto":
      return graphText(scene.graph);
    case "graphPiece": {
      // Lines are counted 1, 2, 3; in the numbers of the graph the bar is read out.
      const { worth, from, to, graph } = scene;
      const read = worth ? Array.from({ length: to - from }, (_, i) => (from + i + 1) * worth) : [];
      return [...graphText(graph), ...read.map(String)];
    }
    case "lines":
      return scene.lines.map((l) => l.map((t) => t.text).join(" | "));
    case "jumps":
      return scene.stops.map(String);
    case "ruler":
      return scene.marks.map((m) => m.label);
    case "chart":
      return scene.numbers.map(String);
    case "bar":
      return [scene.a, scene.b].map(String);
    case "visual":
      if (scene.visual.kind === "table")
        return scene.visual.columns.flat().flatMap((x) => (x === null ? [] : [x]));
      if (scene.visual.kind === "barGraph" || scene.visual.kind === "pictograph")
        return graphText(scene.visual);
      return scene.visual.kind === "barModel"
        ? [scene.visual.total, scene.visual.part].map(String)
        : scene.visual.kind === "bars"
          ? scene.visual.bars.map((b) => String(b.label))
          : scene.visual.kind === "fractionStrips"
            ? scene.visual.strips.map((x) => x.label ?? "")
            : [];
    default:
      return [];
  }
}

/** Graphs print the numbers on the side (or the key), not the values: those the child reads. */
const graphText = (v: Extract<Visual, { kind: "barGraph" | "pictograph" }>): string[] =>
  v.kind === "barGraph" ? v.bars.map((b) => b.label) : v.rows.map((r) => r.label);

/**
 * A whole-number answer may not be printed in the example at all, and from 10 up it may not be
 * said either (small numbers are also used to count jumps and sticks). A fraction or a list may
 * not appear as a whole. The last step is the child's own question again, so it is left out.
 */
export function showsAnswer(
  x: Pick<HowTo, "prompt" | "answer" | "steps" | "another">,
  own: Own,
  /** The answer may be passed while counting (2, 4, 6), but it is never what the example asks. */
  passing = false,
) {
  const answer = plain(own.answer).trim();
  const whole = /^\d[\d ]*$/.test(answer) ? numbersIn(answer)[0] : null;
  const isIt = (text: string) => {
    const t = plain(text);
    if (whole !== null) return numbersIn(t.replace(/\d+\/\d+/g, "")).includes(whole);
    const at =
      ` ${t.replace(/[.?!,:;"“”]+(?=\s|$)/g, " ").replace(/(^|\s)["“”]/g, "$1 ")} `.indexOf(
        ` ${answer} `,
      );
    return at >= 0;
  };
  // 1/2 + 4/8 = 1: "1 whole" and the 1 on a number line are not that answer given away.
  const sum = /\d\/\d+ [+−×]|[+−×] \d+\/\d/.test(plain(own.prompt));
  // 1/2 = □/4: counting rows says 1, 2, 3 as well.
  const count = /\d\/\d+ = □/.test(plain(own.prompt)) && Number(whole) <= 3;
  if (whole !== null && ((whole < 10 && sum) || count)) return plain(x.answer) === answer;
  if (passing && whole !== null)
    return numbersIn(x.answer).includes(whole) || (isIt(x.prompt) && !isIt(own.prompt));
  if (isIt(x.prompt) || isIt(x.answer)) return true;
  const inSteps = (steps: DoStep[]) =>
    steps.some((s) => {
      if (s.scene.kind === "lines" && printedIn(s.scene).some((t) => t === own.prompt))
        return false;
      if (s === steps[steps.length - 1]) return false;
      if (s.choose?.options.some((o) => isIt(o.text))) return true;
      return printedIn(pictureOf(s)).some(isIt) || ((whole === null || whole >= 10) && isIt(s.say));
    });
  return inSteps(x.steps) || inSteps(x.another);
}
