/**
 * Makes the list of the small teaching set to record (#109): docs/review/read-aloud-teaching-clips.md.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/read-aloud-teaching.ts          check (default)
 *   npx tsx --tsconfig tsconfig.json scripts/review/read-aloud-teaching.ts --write  make it again
 *
 * It records, buys and plays nothing.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { essentialLines, estSeconds } from "@/questions/essential-lines";
import { clipIdFor } from "@/questions/read-aloud-ids";

export const TEACHING_CLIPS = "docs/review/read-aloud-teaching-clips.md";
const TITLES = {
  lesson: "In a lesson the child opened: what to tap, and what to look at after a wrong tap",
  help: "When help opens",
  mascot: "From the mascot, on a page with nothing to do now",
};

export function teachingClips(): string {
  const lines = essentialLines();
  const clips = { en: new Map<string, string>(), af: new Map<string, string>() };
  for (const l of lines)
    for (const lang of ["en", "af"] as const) clips[lang].set(clipIdFor(lang, l[lang])!, l[lang]);
  const total = (lang: "en" | "af") =>
    [...clips[lang].values()].reduce((a, t) => a + estSeconds(t), 0);
  const minutes = (s: number) => (s / 60).toFixed(1);
  const out = [
    "# Read to me: the small teaching set for Grades 1 to 3 (#109)",
    "",
    "Made by `scripts/review/read-aloud-teaching.ts` from the app's own words; do not edit by hand. A",
    "test fails when the app's words and this list differ. Nothing is recorded, bought or chosen yet:",
    "who reads, in which voice and at what cost is the founder's decision (question 214). The words are",
    "drafts: no teacher and no language reviewer has read them, so nothing is recorded before that.",
    "",
    `**${clips.en.size} recordings in English (about ${minutes(total("en"))} minutes) and ${clips.af.size} in Afrikaans (about ${minutes(total("af"))} minutes): ${clips.en.size + clips.af.size} together, about ${minutes(total("en") + total("af"))} minutes.** The minutes are`,
    "an estimate at a slow teaching pace, not a measurement. Numbers are read as words. Recordings with",
    "different words never share an id; if a word changes, the old recording stops playing.",
    "",
    "Not in this list, on purpose: every line with a number of the question in it (the Grades 1 to 3",
    "lessons can say about 9 000 different ones in each language), and the other fixed lines, which",
    "belong to one lesson only (about 660 in each language). Those come after this set works.",
  ];
  for (const part of ["lesson", "help", "mascot"] as const) {
    out.push("", `## ${TITLES[part]}`, "");
    out.push("| Line | English | Clip | Afrikaans | Clip |", "| --- | --- | --- | --- | --- |");
    for (const l of lines.filter((x) => x.part === part))
      out.push(
        `| ${l.key.split("/").slice(1).join("/")} | ${l.en} | \`${clipIdFor("en", l.en)}\` | ${l.af} | \`${clipIdFor("af", l.af)}\` |`,
      );
  }
  return `${out.join("\n")}\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--write")) {
    writeFileSync(TEACHING_CLIPS, teachingClips());
    console.log(`${TEACHING_CLIPS} written. Format it with prettier.`);
  } else {
    const flat = (t: string) => t.replace(/ +/g, " ").replace(/-{3,}/g, "---");
    const same = flat(readFileSync(TEACHING_CLIPS, "utf8")) === flat(teachingClips());
    console.log(same ? "The list is up to date." : "The list is out of date: run with --write.");
    process.exit(same ? 0 : 1);
  }
}
