/**
 * Which hand-written questions get a "Show me how" strategy lesson (src/practice/words), counted by
 * kind, subject and grade. Reads files only.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/word-lesson-coverage.ts                 counts
 *   npx tsx --tsconfig tsconfig.json scripts/review/word-lesson-coverage.ts --sample 12 [seed] [kind]
 *
 * --sample prints questions of each kind at random, to read by hand: does the lesson fit the task?
 */
import { askedQuestions } from "@/practice/words/bank";
import { seededRng, shuffle } from "@/practice/numbers";
import { lessonsFor } from "@/practice/words/choose";
import { WORD_KINDS, wordKind, type WordKind } from "@/practice/words/kinds";

const all = askedQuestions(process.cwd()).map((q) => {
  const kind = wordKind(q);
  // Recognised, but no lesson that fits or that does not show the answer: it counts as none.
  return { ...q, sure: kind, kind: lessonsFor(q).length > 0 ? kind : null };
});
const args = process.argv.slice(2);

if (args[0] === "--sample") {
  const n = Number(args[1] ?? 12);
  const rng = seededRng(Number(args[2] ?? 1));
  for (const kind of WORD_KINDS.filter((k) => !args[3] || k === args[3])) {
    console.log(`\n== ${kind}`);
    for (const q of shuffle(
      rng,
      all.filter((x) => x.kind === kind),
    ).slice(0, n))
      console.log(
        `${q.id} ${q.language} | ${q.prompt} | ${q.options.join(" / ")} | = ${q.right.join(" + ")}`,
      );
  }
} else {
  const count = (list: typeof all) => {
    const kinds = {} as Record<WordKind, number>;
    for (const q of list) if (q.kind) kinds[q.kind] = (kinds[q.kind] ?? 0) + 1;
    return { all: list.length, lesson: list.filter((q) => q.kind).length, kinds };
  };
  console.log("All", JSON.stringify(count(all)));
  for (const lang of ["en", "af"]) {
    console.log(`\n${lang}`, JSON.stringify(count(all.filter((q) => q.language === lang))));
    const subjects = [...new Set(all.filter((q) => q.language === lang).map((q) => q.subject))];
    for (const s of subjects) {
      const cells = [1, 2, 3, 4, 5, 6, 7].map((g) => {
        const c = count(all.filter((q) => q.language === lang && q.subject === s && q.grade === g));
        return c.all ? `${c.lesson}/${c.all}` : "-";
      });
      const c = count(all.filter((q) => q.language === lang && q.subject === s));
      console.log([s, ...cells, `${c.lesson}/${c.all}`].join(" | "));
    }
  }
  for (const k of WORD_KINDS) {
    const of = all.filter((q) => q.kind === k);
    const by = (f: (q: (typeof all)[number]) => boolean) => of.filter(f).length;
    console.log(
      `${k}: ${of.length} of ${all.filter((q) => q.sure === k).length} recognised (en ${by((q) => q.language === "en")}, af ${by((q) => q.language === "af")}; Grades 1-3 ${by((q) => q.grade <= 3)}, 4-7 ${by((q) => q.grade > 3)})`,
    );
  }
}
