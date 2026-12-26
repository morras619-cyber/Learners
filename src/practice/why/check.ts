/**
 * Finds explanations that explain nothing. Used by why.test.ts and scripts/review/why-survey.ts,
 * never by the app. It reads only words and numbers: it cannot say that an explanation is good.
 */
import { valueOf } from "../maths/kit";

export type Fault =
  /** Only the question and the answer again. */
  | "circular"
  /** Says "the answer is ..." without the sum that gives it. */
  | "hidden"
  /** The answer is never reached: only a rule, or it stops halfway. */
  | "unfinished"
  /** A sum that is not true, or words that are wrong for these numbers. */
  | "false"
  /** "Count to 0 aloud: ." */
  | "empty"
  /** True for another thing on offer too: "4 square corners" is a square as well. */
  | "both"
  /** "1 weeks", "2 place(s)", "a octagon". */
  | "plural";

/** Words that carry no reason, in both languages. */
const EMPTY = new Set(
  (
    "a an the right answer is are it so this that there number in of to and next then finish first " +
    "write as sentence check with opposite operation addition multiplication r " +
    "'n die regte antwoord is dit dus so daar getal van tot en volgende dan klaar maak eers eerste " +
    "skryf as getallesin kontroleer met optel optelling maal teenoorgestelde bewerking"
  ).split(" "),
);
const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, "$1")
    .replace(/^(count in order|tel in volgorde)(?=: [^,]* = )/, "")
    .split(/[^\p{L}\p{N}'%,/\p{Extended_Pictographic}√∛²³]+/u)
    .map((t) => t.replace(/^[,']+(?=.)|[,']+$/g, ""))
    .filter((t) => t && t !== ",");

const oneOf = (many: string) =>
  new RegExp(`(^|[^\\d,/ \u00a0])[ \u00a0]?1 (${many})(?![\\p{L}])`, "iu");
const EN_ONE = oneOf(
  "seconds|minutes|hours|days|weeks|months|years|places|lines|groups|jumps|steps|pens|parts|pieces|pictures|layers|rows|digits|learners|cubes|squares|children|sides|wholes|rounds|ones|tens|hundredths|numbers|pairs|people|friends",
);
const AF_ONE = oneOf(
  "sekondes|minute|ure|dae|weke|maande|plekke|groepe|spronge|treë|penne|dele|stukke|prentjies|simmetrielyne|lae|rye|syfers|leerders|kubusse|vierkante|kinders|sye|heles|rondtes|ene|tiene|honderdstes|getalle|pare|mense|maats",
);

const sums = (text: string) =>
  text
    .split(/[.;:]\s|[,;:] |[.;:]$|\?/)
    .filter((x) => x.includes(" = "))
    .map((x) => x.replace(/R(?=\d)/g, "").split(" = "));
const fraction = (text: string) => {
  const x = /^(?:(\d+)[ \u00a0])?(\d+)\/(\d+)$/.exec(text.trim());
  return x ? Number(x[1] ?? 0) + Number(x[2]) / Number(x[3]) : null;
};
/** Without the words before it: "Take 2 + 3" is worth 5. (A word after a number is a unit.) */
const sumOnly = (text: string) =>
  /(?<=\p{L}[ \u00a0])[\d√∛(][\d \u00a0+−×÷()/,√∛²³]*$/u.exec(text)?.[0] ?? text;
const worth = (text: string, first: boolean) => {
  // Only at the start: "= 4 200 and 7 × 660 =" holds two sums, not one.
  const t = first ? sumOnly(text.trim()) : text.trim();
  return fraction(t) ?? valueOf(t);
};

/** The hour on a 24-hour clock, from "22:05" or "10:05 p.m.". */
function hourIn(text: string): number | null {
  const half = /(?<!\d)(\d{1,2}):\d\d (a\.m|p\.m|vm|nm)/.exec(text);
  if (half) return (Number(half[1]) % 12) + (/^[pn]/.test(half[2]) ? 12 : 0);
  const day = /(?<!\d)(\d\d):\d\d/.exec(text);
  return day ? Number(day[1]) : null;
}
/** "before noon" for 22:05, "12 p.m. is noon itself" for 00:20. */
function wrongPartOfDay(text: string, hour: number): boolean {
  const says = (re: RegExp) => re.test(text);
  return (
    (says(/before noon|voor die middag/i) && hour >= 12) ||
    (says(/after noon|n\u00e1 die middag/i) && hour < 13) ||
    (says(/noon itself|middag self/i) && hour !== 12) ||
    (says(/start of the day|begin van die dag/i) && hour !== 0)
  );
}
/** Four sides are not a reason: a kite has four sides too. */
const FOUR_SIDED =
  /^(parallelogram|rhombus|trapezium|kite|square|rectangle|ruit|trapesium|vlie\u00ebr|vierkant|reghoek)$/;

export function faultsIn(
  text: string,
  q: { templateKey: string; prompt: string; answer: string; minute?: number; af?: boolean },
): Fault[] {
  const faults = new Set<Fault>();
  const known = new Set([...tokens(q.prompt), ...tokens(q.answer)]);
  // "1 m = 100 cm, so 100 ÷ 100 = 1" is a reason, even when it needs no new word.
  const converts = q.templateKey === "convert-units" && /[×÷]/.test(text);
  if (!converts && tokens(text).every((t) => known.has(t) || EMPTY.has(t))) faults.add("circular");
  const numbers = (x: string) =>
    tokens(x.replace(/R(?=\d)/g, "").replace(/\//g, " / ")).filter((t) => /\d/.test(t));
  const said = new Set(numbers(text));
  if (numbers(q.answer).some((n) => !said.has(n))) faults.add("unfinished");
  if (/(finish: the answer is|klaar: die antwoord is)/i.test(text)) faults.add("hidden");
  for (const chain of sums(text)) {
    const values = chain.map((x, i) => worth(x, i === 0));
    if (
      values.some(
        (v, i) =>
          i > 0 && v !== null && values[i - 1] !== null && Math.abs(v - values[i - 1]!) > 1e-9,
      )
    )
      faults.add("false");
  }
  if (text.includes("undefined")) faults.add("false");
  if (/:\s*([.,;]|$)|,\s*[,.]|\(\s*\)/.test(text.replace(/\.\.\./g, "…"))) faults.add("empty");
  if (q.templateKey === "time-24h") {
    const hour = hourIn(q.prompt);
    if (hour !== null && wrongPartOfDay(text, hour)) faults.add("false");
  }
  // 2⁴ is four 2s: multiplied three times, not four.
  if (
    /multiplied \d+ times|times itself (three|\d+)|\d+ keer (met homself|vermenigvuldig)/i.test(
      text,
    )
  )
    faults.add("false");
  if (/homself (drie|\d+) keer/i.test(text)) faults.add("false");
  if (/still left\. That is|nog oor\. Dit is/i.test(text)) faults.add("false");
  if (
    q.templateKey === "name-shape" &&
    FOUR_SIDED.test(q.answer) &&
    !/parallel|ewewydig|equal|ewe lan[kg]|gelyke|corners|hoeke/i.test(text)
  )
    faults.add("unfinished");
  // "Square" stands next to "rectangle", and "cube" next to "prism": the reason must rule it out.
  if (
    /^(rectangle|reghoek|parallelogram|rectangular prism|reghoekige prisma)$/.test(q.answer) &&
    /^name-/.test(q.templateKey) &&
    !/\bnot\b|\bnie\b/.test(text)
  )
    faults.add("both");
  // "How many hours": as many are counted as there are, and the hour of starting is none of them.
  if (q.templateKey === "time-passed") {
    const hours = /^\d+/.exec(q.answer)?.[0] ?? "0";
    const counted = [...text.matchAll(/ (\d+)(?=[,.])/g)].map((x) => x[1]);
    if (counted.length !== Number(hours) || (counted.length && counted.at(-1) !== hours))
      faults.add("false");
  }
  if (/comma|komma/i.test(text) && !/\d,\d/.test(`${q.prompt} ${q.answer}`)) faults.add("false");
  if (/hour hand is at|uurwyser is by/i.test(text) && (q.minute ?? 0) > 0) faults.add("false");
  if (q.templateKey === "time-24h" && /\b12:\d\d\b|\b00:\d\d\b/.test(`${q.prompt} ${q.answer}`))
    if (/^(Add 12|Morning|Tel 12|Oggend)/.test(text)) faults.add("false");
  if (/\((s|e|ke|n)\)/.test(text) || (q.af ? AF_ONE : EN_ONE).test(text)) faults.add("plural");
  if (!q.af && /(?<!\p{L})a [aeio]\p{L}/u.test(text) && !/(?<!\p{L})a one-/u.test(text))
    faults.add("plural");
  return [...faults];
}

/** Words that turn a question around, in both languages. */
const TURNS =
  /(?<!\p{L})(?:before|after|voor|ná|left(?= of)|right of|links|regs|sides?|corners?|sye|hoeke|angles?|longest|shortest|langste|kortste|bigger|smaller|groter|kleiner|days?|months?|dag|maand|mode|modus|median|mediaan|mean|gemiddelde|range|omvang|faces|edges|vertices|vlakke|rande|hoekpunte|square|triangle|rectangle|vierkant|driehoek|reghoek)(?!\p{L})/giu;
/** Questions that talk about something the child must see. */
const LOOKS =
  /this (shape|angle|object|3-D|box)|the shape|circled|are there\?|coloured in|shaded|are these|marked part|just to the|flow diagram|the longest|the shortest|least to most|hierdie (vorm|hoek|voorwerp|3D|boks)|die vorm|omkring|is daar\?|ingekleur|gemerkte|net (links|regs)|vloeidiagram|die langste|die kortste|minste na meeste/i;
const CHOOSE = /^(which|watter) [^\d"]*\?$/i;

type Seen = { prompt: string; steps: { say: string; scene: { kind: string } }[] };
/**
 * Is an example about the same thing, and can the child see what it talks about? It looks only at
 * what is on the screen, on purpose not at the rules example.ts picks its examples with.
 */
export function exampleFaults(
  ex: Seen,
  own: { templateKey: string; prompt: string; workedStep?: string },
  why: string,
): ("picture" | "choices" | "task")[] {
  const faults: ("picture" | "choices" | "task")[] = [];
  const [first, ...under] = ex.prompt.split("\n");
  const drawn = ex.steps.some((s) => s.scene.kind !== "lines");
  if (LOOKS.test(first) && !drawn) faults.push("picture");
  if (
    own.templateKey !== "calendar" &&
    CHOOSE.test(first) &&
    !LOOKS.test(first) &&
    !drawn &&
    !under.length
  )
    faults.push("choices");
  const laws = own.templateKey === "number-properties" || own.templateKey === "expand-number";
  const turns = (t: string) => [
    ...new Set((t.split("\n")[0].match(TURNS) ?? []).map((x) => x.toLowerCase())),
  ];
  const signs = (t: string) =>
    [...new Set(t.replace(/(^|[ (\n])−(?=\d)/g, "").match(/[+−×÷]/g) ?? [])].sort();
  const same = (a: string[], b: string[]) => a.join() === b.join();
  const names = own.templateKey === "solid-properties";
  if (!names && !same(turns(ex.prompt), turns(own.prompt))) faults.push("task");
  else if (names && turns(ex.prompt)[0] !== turns(own.prompt)[0]) faults.push("task");
  else if (!laws && !same(signs(ex.prompt), signs(own.prompt))) faults.push("task");
  // In a story the sign is in the reason: joining, taking away, equal groups or sharing.
  else if (/story|word-problem|money/.test(own.templateKey)) {
    const kind = (t: string) => t.split(/[.?:] /)[0].replace(/\d[\d \u00a0]*/g, "#");
    const says = ex.steps.map((s) => s.say).join(" ");
    if (kind(says).slice(0, 12) !== kind(why).slice(0, 12)) faults.push("task");
  }
  return faults;
}
