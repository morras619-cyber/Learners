/**
 * Which kinds of question may have the shared skill step (issue #6, FD-0127; switch SKILL_STEP), per
 * subject. A LIST OF WHAT IS ALLOWED: a kind that is not here, because it is new or because nobody has
 * read it, is never asked alone. A subject without a list has no step.
 *
 * The one rule: two questions are the same skill only if the same lesson answers both. A lesson does
 * one task. A kind that mixes tasks (LCM or HCF) is allowed only for the settings that ask one of
 * them, and then that task is part of the skill's name. Where one setting needs more than one lesson,
 * by its numbers, the skill is named sum by sum: by what was asked (adding or taking away) and by the
 * way its own lesson works (skill-methods.ts, skill-asked.ts).
 * skill-kinds.test.ts holds every setting of the curriculum against the lessons really made for it.
 */
import { getConfig } from "@/lib/config";
import { EASY_KINDS, noWork } from "./easy-answers";
import { methodName, methodOf, METHODS } from "./skill-methods";

type Params = Record<string, unknown>;
/** True: one task, whatever the setting. Else the task of a setting ("": the kind's own name); null when it mixes tasks. */
export type OneTask = true | ((params: Params) => string | null);

const only =
  (field: string): OneTask =>
  (p) => {
    const asks = p[field];
    return Array.isArray(asks) && asks.length === 1 ? String(asks[0]) : null;
  };
const when =
  (task: string, field: string, value: unknown): OneTask =>
  (p) =>
    JSON.stringify(p[field]) === JSON.stringify(value) ? task : null;

/**
 * Left out on purpose, with every setting mixing tasks: word-problem, measure-story,
 * add-subtract-fractions, position, compare-numbers, time-24h, convert-units (both ways), read-bar-graph,
 * read-double-bar-graph, tally, fraction-of (one part or several), compare-fractions, multiply-fractions,
 * lcm-hcf, squares-cubes, exponents, powers-mixed, order-of-operations, flow-diagram, substitute,
 * triangle-type, area-formula, geometric-pattern, enlargement. Each needs a split by what was asked
 * before it can come back.
 *
 * Left out because one lesson teaches one name and not the others: circle-part, name-solid,
 * name-shape, angle-type. Left out because most questions offer only two answers, and one of two can be a
 * guess (one-of-two.ts): odd-even, prime-composite, decimal-compare, compare-measures, name-lines with
 * pairs, integers (compare). Left out because the easier levels ask something else than the setting
 * says: table-rule with a far column. Left out because one little rule ("say the number again") is
 * always right (easy-answers.ts): add-zero, and number-properties with the zero or the one alone.
 */
const MATH: Record<string, OneTask> = {
  // One task in every setting.
  "order-numbers": true,
  "compare-symbol": true,
  "number-neighbours": true,
  "number-names": true,
  "count-on": true,
  "add-subtract-within": true,
  add: true,
  subtract: true,
  divide: true,
  "expand-number": true,
  "place-value": true,
  "round-off": true,
  "missing-addend": true,
  multiply: true,
  "divide-remainder": true,
  "multiple-of": true,
  "factor-of": true,
  "prime-factors": true,
  "name-fraction": true,
  "share-equally": true,
  "add-fractions": true,
  "equivalent-fraction": true,
  "simplify-fraction": true,
  "decimal-place-value": true,
  "shape-pattern": true,
  symmetry: true,
  transformation: true,
  perimeter: true,
  "area-count": true,
  "surface-area": true,
  volume: true,
  "time-passed": true,
  "time-interval": true,
  "pie-chart": true,
  "simple-interest": true,
  // One task in some settings only.
  "count-objects": (p) => (Number(p.max) <= 20 ? "one by one" : null),
  "compare-collections": when("same", "asks", ["same"]),
  "missing-number": when("+", "ops", ["+"]),
  "times-table": when("times", "divide", false),
  "number-pattern": only("kinds"),
  "table-rule": (p) => (p.farTerm ? null : "next"),
  "read-clock": when("minutes", "kinds", ["five", "minute"]),
  calendar: only("asks"),
  "time-units": only("pairs"),
  "convert-decimal-units": only("pairs"),
  "read-pictograph": only("asks"),
  "count-sides": only("ask"),
  "solid-properties": only("ask"),
  "name-lines": (p) => (Array.isArray(p.lines) && !p.lines.includes("parallel") ? "ends" : null),
  money: when("altogether", "change", false),
  "percent-of": when("part", "change", false),
  "fraction-decimal-percent": only("pairs"),
  "decimal-calc": (p) => {
    const op = Array.isArray(p.ops) && p.ops.length === 1 ? p.ops[0] : null;
    return op === "×10" || op === "round" ? op : null;
  },
  "number-properties": when("distributive", "laws", ["distributive"]),
  "data-summary": only("stats"),
  "ratio-rate": when("rate", "kinds", ["rate"]),
};

/** Maths only. For the other subjects: docs/review/skill-step-other-subjects.md, nothing enabled. */
export const ALLOWED_KINDS: Record<string, Record<string, OneTask>> = { MATH };

/** The subjects whose topics have the step. */
export const skillSubjects = () => Object.keys(ALLOWED_KINDS);

/** Only with the switch, the intelligent homepage and draft content, and for a subject with a list. */
export const stepIsOn = (subject: string) => {
  const { skillStep, intelligentHome, allowDraftContent } = getConfig();
  return skillStep && intelligentHome && allowDraftContent && Object.hasOwn(ALLOWED_KINDS, subject);
};

/** Is this kind named sum by sum (skill-asked.ts)? Then its setting alone does not say the skill. */
export const hasMethods = (subject: string, kind: string) =>
  Object.hasOwn(ALLOWED_KINDS, subject) &&
  Object.hasOwn(ALLOWED_KINDS[subject], kind) &&
  (Object.hasOwn(METHODS, kind) || Object.hasOwn(ASKS, kind) || EASY_KINDS.includes(kind));

type Own = { prompt: string; answer: string };
/** More or less than the last number of the question? */
const upOrDown = ({ prompt, answer }: Own) => {
  const numbers = prompt.replace(/(?<=\d)\s(?=\d{3}(?!\d))/g, "").match(/\d+/g) ?? [];
  const change = Number(answer) - Number(numbers.at(-1));
  return change > 0 ? "up" : change < 0 ? "down" : null;
};
/** The easy percentages a lesson goes along (how-to/percent.ts, PATHS). */
const PER_CENT: Record<string, string> = {
  50: "half",
  25: "half twice",
  75: "half and a quarter",
  10: "one tenth",
  20: "tenths",
  30: "tenths",
  40: "tenths",
};
/**
 * What this very sum asks, where the last line of its lesson does not say it: one setting asks two
 * things with the same way of working, or the way differs in the middle (skill-middle.test.ts).
 */
const ASKS: Record<string, (own: Own) => string | null> = {
  "count-on": upOrDown,
  "number-neighbours": upOrDown,
  "add-subtract-within": ({ prompt }) => /[+−]/.exec(prompt)?.[0] ?? null,
  // One step from the tables, or tens of groups first (how-to/divide.ts: as many steps as digits).
  "divide-remainder": ({ answer }) =>
    /^\d(?!\d|[ \u00a0]\d)/.test(answer) ? "one step" : "tens of groups",
  "percent-of": ({ prompt }) => PER_CENT[/(\d+)%/.exec(prompt)?.[1] ?? ""] ?? null,
  "number-names": ({ answer }) => (/\d/.test(answer) ? "number" : "words"),
};

/**
 * The name of a skill, or null where nothing may be checked alone: the kind is not allowed, or its
 * setting mixes tasks. `side` is the part of its kind a hand-written question asks.
 */
export function skillName(
  subject: string,
  kind: string,
  about: { params?: unknown; side?: string | null },
): string | null {
  const kinds = Object.hasOwn(ALLOWED_KINDS, subject) ? ALLOWED_KINDS[subject] : {};
  const rule = Object.hasOwn(kinds, kind) ? kinds[kind] : undefined;
  if (!rule) return null;
  const task = rule === true ? "" : rule((about.params ?? {}) as Params);
  if (task === null) return null;
  const side = [task, about.side ?? ""].filter(Boolean).join(", ");
  return side ? `${kind}#${side}` : kind;
}
/**
 * What this lesson teaches about its own question: the kind, the task of its setting, what the
 * question asks, and the way the lesson works. Null: a short cut for special numbers, or a line that
 * nobody has read.
 */
export function taughtSkill(
  subject: string,
  kind: string,
  params: unknown,
  { lesson, own }: { lesson: Parameters<typeof methodOf>[1]; own: Own },
) {
  const method = methodOf(kind, lesson);
  const asks = Object.hasOwn(ASKS, kind) ? ASKS[kind](own) : "";
  if (method === null || method?.special || asks === null || noWork(kind, own)) return null;
  const side = [asks, method ? methodName(kind, method) : ""].filter(Boolean).join(", ");
  return skillName(subject, kind, { params, side });
}
/** The kind alone, which has a name for the child (i18n/kind-names.ts). */
export const kindIn = (skill: string) => skill.split("#")[0];
