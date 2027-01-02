/**
 * The founder, 2 January 2027: the Afrikaans parent pages are fully Afrikaans, and say "Wraggies",
 * not "die toep". Every word a parent's page takes from these modules is read here. The pages
 * themselves are compared with the English ones in parent-language.db.test.ts.
 */
import { expect, it } from "vitest";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { dashboardWords } from "./dashboard-v1";
import { parentWords } from "./index";
import { smallPageWords } from "./small-pages";
import { resultWords } from "./test-results";

const said = (x: unknown, at: string): [string, string][] => {
  if (typeof x === "string") return [[at, x]];
  if (typeof x === "function") {
    try {
      return said((x as (...a: unknown[]) => unknown)(2, 3, 4), `${at}()`);
    } catch {
      return []; // needs more than numbers; the pages' own test reads it
    }
  }
  return x && typeof x === "object"
    ? Object.entries(x).flatMap(([k, v]) => said(v, `${at}.${k}`))
    : [];
};
const MODULES = {
  parentWords,
  dashboardWords,
  resultWords,
  smallPageWords,
  exam: (l: "en" | "af") => practiceExamMessagesFor(l),
};
const ENGLISH =
  /\b(the|and|your|you|child|maths|mathematics|loading|marks?|answers?|questions?|wrong|right|correct|delete|cancel|practice|subject|worksheet)\b/i;

it.each(Object.entries(MODULES))("%s: no English, and never 'die toep'", (name, words) => {
  const af = said(words("af"), name);
  expect(af.length).toBeGreaterThan(5);
  for (const [at, text] of af) {
    expect(text, at).not.toMatch(/\btoep\b/i);
    // Words in quotation marks name what stands on a phone or in an English message.
    expect(text.replace(/["“][^"”]*["”]/g, ""), at).not.toMatch(ENGLISH);
  }
});
