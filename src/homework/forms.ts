/**
 * Homework Helper (LE6.03): questions a child picks in parts instead of typing a sum. For a word
 * sum the child chooses what happens, fills in what we know and chooses what must be found: the app
 * never reads the story itself. One description for the website and the phone app. What is picked
 * becomes one line of text (`formText`) that readHomework checks like any typed sum.
 */
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { messagesFor } from "@/i18n";
import { FAMILIES, type Family } from "./families";
import {
  FINDS,
  sideNames,
  STORIES,
  STORY,
  TIMES,
  UNITS,
  type TimePair,
  type UnitPair,
} from "./kinds";

/** `keys`: which phone keyboard fits; "text" where a "/" may be needed. */
export type FormField =
  | { label: string; keys: "whole" | "decimal" | "text" }
  | { label: string; options: { value: string; label: string }[] };
/** One kind of question; a form with more than one asks the child to pick first. */
export type FormKind = { id: string; name: string; fields: FormField[] };
export type Form = { id: string; name: string; pick: string | null; kinds: FormKind[] };

export const formText = (kindId: string, values: readonly string[]) =>
  `#${kindId}:${values.map((v) => v.trim()).join(":")}`;

export function formsFor(grade: number, language: string): Form[] {
  const k = homeworkKindsFor(language);
  const m = messagesFor(language);
  const from = (f: Family) => grade >= FAMILIES[f].fromGrade;
  const whole = (label: string): FormField => ({ label, keys: "whole" });
  const one = (id: keyof typeof k.form, fields: FormField[]): Form => ({
    id,
    name: k.form[id],
    pick: null,
    kinds: [{ id, name: k.form[id], fields }],
  });

  const stories = STORIES.filter((s) => from(`story-${s}`));
  const finds = FINDS.filter((x) => stories.some((s) => STORY[s].find === x));
  const story: Form = {
    id: "story",
    name: k.form.story,
    pick: k.storyTitle,
    kinds: stories.map((s) => ({
      id: `story-${s}`,
      name: k.story[s].name,
      fields: [
        whole(k.story[s].a),
        whole(k.story[s].b),
        { label: k.mustFind, options: finds.map((x) => ({ value: x, label: k.find[x] })) },
      ],
    })),
  };

  const units = (Object.keys(UNITS) as UnitPair[]).filter((p) => p !== "kl-l" || grade >= 6);
  const times = (Object.keys(TIMES) as TimePair[]).filter(
    (p) => p === "week-day" || from("time-units"),
  );
  const f = k.field;
  const shapes = (what: "perimeter" | "area"): Form => ({
    id: what,
    name: k.form[what],
    pick: k.choose,
    kinds: (["square", "rectangle", "triangle"] as const)
      .filter((s) => what === "perimeter" || s !== "triangle" || from("area-triangle"))
      .map((s) => ({
        id: `${what}-${s}`,
        name: k.shape[s],
        fields: sideNames({ kind: what, shape: s }, k).map(whole),
      })),
  });

  return [
    story,
    ...(from("compare-whole")
      ? [
          one("compare", [
            { label: f.first, keys: "text" },
            { label: f.second, keys: "text" },
          ]),
        ]
      : []),
    ...(from("round")
      ? [
          one("round", [
            whole(f.number),
            {
              label: f.nearest,
              options: ["10", "100", "1000"].map((v) => ({ value: v, label: v })),
            },
          ]),
        ]
      : []),
    ...(from("round-decimal")
      ? [
          one("round-decimal", [
            { label: f.number, keys: "decimal" },
            { label: f.places, options: ["1", "2"].map((v) => ({ value: v, label: v })) },
          ]),
        ]
      : []),
    ...(from("simplify") ? [one("simplify", [{ label: f.fraction, keys: "text" }])] : []),
    ...(from("units")
      ? [
          one("units", [
            { label: f.number, keys: "decimal" },
            {
              label: f.change,
              options: units.flatMap((p) => {
                const { big, small } = UNITS[p];
                return [
                  { value: p, label: `${big} → ${small}` },
                  { value: p.split("-").reverse().join("-"), label: `${small} → ${big}` },
                ];
              }),
            },
          ]),
        ]
      : []),
    ...(from("time-weeks")
      ? [
          one("time", [
            whole(f.number),
            {
              label: f.change,
              options: times.map((p) => ({
                value: p,
                label: `${m.mq.timeUnit(TIMES[p].big)} → ${m.mq.timeUnit(TIMES[p].small)}`,
              })),
            },
          ]),
        ]
      : []),
    ...(from("perimeter") ? [shapes("perimeter")] : []),
    ...(from("area") ? [shapes("area")] : []),
    ...(from("volume") ? [one("volume", sideNames({ kind: "volume" }, k).map(whole))] : []),
    ...(from("hcf-lcm")
      ? (["hcf", "lcm"] as const).map((id) => one(id, [whole(f.first), whole(f.second)]))
      : []),
  ];
}
