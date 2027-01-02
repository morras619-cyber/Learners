/**
 * Which kinds of question may have the shared skill step (issue #6, FD-0127; switch SKILL_STEP), per
 * subject. A LIST OF WHAT IS ALLOWED: a kind that is not here, because it is new or because nobody has
 * read it, is never asked alone. A subject without a list has no step.
 *
 * The one rule: two questions are the same skill only if the same lesson answers both. A lesson does
 * one task. A kind that mixes tasks (adding or taking away, before or after, LCM or HCF) is allowed
 * only for the settings that ask one of them, and then that task is part of the skill's name.
 * skill-kinds.test.ts holds every setting of the curriculum against the lessons really made for it.
 */
import { getConfig } from "@/lib/config";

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

const upTo = (range: unknown, most: number) =>
  Number((range as { max?: unknown } | undefined)?.max) <= most;

/**
 * Left out on purpose, with every setting mixing tasks: number-neighbours and add-subtract-within
 * (open question 621), word-problem, measure-story, add-subtract-fractions, count-on (forwards or
 * backwards), position, compare-numbers, time-24h, convert-units (both ways), read-bar-graph,
 * read-double-bar-graph, tally, fraction-of (one part or several), compare-fractions, multiply-fractions,
 * lcm-hcf, squares-cubes, exponents, powers-mixed, order-of-operations, flow-diagram, substitute,
 * triangle-type, area-formula, geometric-pattern, enlargement. Each needs a split by what was asked
 * before it can come back.
 *
 * Left out because one lesson teaches one name and not the others: circle-part, name-solid,
 * name-shape, angle-type. Left out because most questions offer only two answers, and one of two can be a
 * guess (one-of-two.ts): odd-even, prime-composite, decimal-compare, compare-measures, name-lines with
 * pairs, integers (compare). Left out because the easier levels ask something else than the setting
 * says: table-rule with a far column.
 */
const MATH: Record<string, OneTask> = {
  // One task in every setting.
  "order-numbers": true,
  "compare-symbol": true,
  "expand-number": true,
  "place-value": true,
  "round-off": true,
  add: true,
  subtract: true,
  "add-zero": true,
  "missing-addend": true,
  // The tables have another lesson than bigger numbers, which are broken up.
  multiply: (p) => (upTo(p.a, 10) && upTo(p.b, 10) ? "tables" : ""),
  divide: true,
  "divide-remainder": true,
  "multiple-of": true,
  "factor-of": true,
  "prime-factors": true,
  "name-fraction": true,
  "share-equally": true,
  "add-fractions": true,
  "equivalent-fraction": (p) => (p.words ? "words" : "numbers"),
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
  "number-names": only("direction"),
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
  "number-properties": only("laws"),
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
 * What the lesson that was really shown taught. The name of its setting, but for 10 × 4 a setting with
 * bigger numbers gives the lesson of the tables: that one has the tables' name.
 */
export function taughtSkill(subject: string, kind: string, params: unknown, example: string) {
  const skill = skillName(subject, kind, { params });
  if (kind !== "multiply" || !skill) return skill;
  const numbers = (example.replace(/(?<=\d)\s(?=\d{3})/g, "").match(/\d+/g) ?? []).map(Number);
  return numbers.every((n) => n <= 10) ? "multiply#tables" : skill;
}
/** The kind alone, which has a name for the child (i18n/kind-names.ts). */
export const kindIn = (skill: string) => skill.split("#")[0];
