/**
 * Subject lessons (src/practice/subjects), for reading by hand. Reads files only.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/subject-lessons.ts          counts by grade
 *   ... --list            every attached question, with its lesson and how many examples it can get
 *   ... --print ID ...    the short print to put next to an id AFTER reading the question again
 *   ... --read KIND en    every word of one lesson of that kind
 */
import { askedQuestions } from "@/practice/words/bank";
import { subjectLessons, printOf } from "@/practice/subjects";
import { ATTACHED } from "@/practice/subjects/attached";
import { asWordSteps } from "@/practice/subjects/in-words";

const bank = askedQuestions(process.cwd());
const [what, ...rest] = process.argv.slice(2);
const mine = bank.filter((q) => ATTACHED[q.id]);

if (what === "--print")
  for (const id of rest) {
    const [en, af] = (["en", "af"] as const).map((l) =>
      printOf(bank.find((q) => q.id === id && q.language === l)!),
    );
    console.log(`"${id}": { en: "${en}", af: "${af}" }`);
  }
else if (what === "--read") {
  const q = mine.find((x) => ATTACHED[x.id].kind === rest[0] && x.language === rest[1])!;
  const lesson = subjectLessons(q)[0];
  console.log(`${q.id}: ${q.prompt}\n\n# ${lesson.prompt}`);
  for (const way of [lesson.steps, lesson.another ?? []]) {
    console.log("\n--");
    for (const s of asWordSteps(way, q.language))
      console.log(
        `* ${s.say}\n    [${(s.show ?? []).join(" / ")}]${
          s.act && "cards" in s.act
            ? s.act.cards.map((c) => `\n    ${c.fits ? "+" : "-"} ${c.text}: ${c.reply}`).join("")
            : ""
        }`,
      );
  }
} else if (what === "--list")
  for (const q of mine)
    console.log(
      `${q.id} ${q.language} ${ATTACHED[q.id].kind} x${subjectLessons(q).length} | ${q.prompt} | = ${q.right.join(" + ")}`,
    );
else {
  const count: Record<string, number> = {};
  for (const q of mine)
    if (subjectLessons(q).length > 0) {
      const key = `Grade ${q.grade} ${q.subject} ${ATTACHED[q.id].kind} ${q.language}`;
      count[key] = (count[key] ?? 0) + 1;
    }
  for (const key of Object.keys(count).sort()) console.log(key, count[key]);
  console.log(
    "All",
    Object.values(count).reduce((a, b) => a + b, 0),
    "of",
    mine.length,
  );
}
