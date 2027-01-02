/**
 * For the browser tests only: rounds for a made-up child whose questions are chosen by kind, each
 * with the longest answers the question bank has for the child's grade and language, so the screens
 * are looked at when they are fullest. One round of five per kind: a question made by code five times
 * (opening the round gives the repeats new numbers), or the fullest one from the question files and
 * then four others of its kind, because the app never asks the same one twice. A kind is a
 * maths template ("order-numbers") or a tap format ("choose_one"); "fullest" stands for the kinds
 * with the longest answers and the longest words, and one of every tap format; "typed" for the
 * three longest questions answered on the number pad, "pictures" for picture answers. A kind the grade
 * does not have is left out; "prime-factors@278" is a question made by code with this number in it; "id:..." is one question of the question files. Prints the rounds. Refuses to run in production.
 *   npx tsx e2e/seed-question-rounds.ts <child id> <activity> <kind> [<kind> ...]
 */
import { createDb } from "@/db/client";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { parseConfig } from "@/lib/config";
import { LEVELS } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import {
  createSession,
  questionsForTopics,
  tapVariant,
  templateVariant,
  type PracticeQuestion,
  type Variant,
} from "@/practice/session";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

export type Round = { sessionId: string; kind: string; answer: string };

const answersOf = (v: Variant) =>
  v.choices ?? [...(v.tap?.options ?? []), ...(v.tap?.targets ?? [])].map((o) => o.text);
const longest = (words: string[]) => Math.max(0, ...words.map((w) => w.length));
/** The longest answer decides how full a card is; then all of them together. */
const fullness = (v: Variant) => longest(answersOf(v)) * 1000 + answersOf(v).join("").length;
const longestWord = (v: Variant) => longest(answersOf(v).flatMap((a) => a.split(/ /)));
const most = <T>(list: T[], of: (x: T) => number) => list.reduce((a, b) => (of(b) > of(a) ? b : a));

async function main() {
  const [childId, activity, ...kinds] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to start a test round in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: childId } });
    const language = toLanguage(child.language);
    const m = messagesFor(language);
    const topics = await db.topic.findMany({
      where: { curriculumVersion: { isActive: true }, grade: { number: child.gradeNumber } },
      select: { id: true },
    });
    const bank = await questionsForTopics(
      db,
      child,
      topics.map((t) => t.id),
      true,
    );
    const rng = seededRng(7);
    const kindOf = (q: PracticeQuestion) =>
      q.templateKey ?? (q.content as { format: string }).format;
    const inBank = bank.flatMap((q) => {
      const tap = q.source === "authored";
      const ways = tap
        ? [tapVariant(q.authoredKey!, q.content, language, rng)]
        : LEVELS.flatMap((level) =>
            Array.from({ length: 10 }, () =>
              templateVariant(q.templateKey!, q.params, level, rng, m),
            ),
          );
      const v = most(ways, fullness);
      return [{ kind: kindOf(q), q, v, tap, ways }];
    });
    const typed = () =>
      inBank
        .flatMap((x) => {
          const ways = x.ways.filter((v) => v.type === "numeric");
          return ways.length > 0 ? [{ ...x, v: most(ways, (v) => v.prompt.length) }] : [];
        })
        .sort((a, b) => b.v.prompt.length - a.v.prompt.length)
        .slice(0, 3);
    const pictures = () => {
      const found = inBank.filter((x) => x.v.tap?.options.some((o) => o.emoji));
      return [...new Set(found.map((x) => x.kind))].map((kind) =>
        most(
          found.filter((x) => x.kind === kind),
          (x) => x.v.tap!.options.length,
        ),
      );
    };
    const fullestOf = (kind: string) => {
      const found = inBank.filter((x) => x.kind === kind);
      return found.length > 0 ? [most(found, (x) => fullness(x.v))] : [];
    };
    /** The question that code can make with this number in it. */
    const withNumber = (kind: string) => {
      const [key, number] = kind.split("@");
      for (const x of inBank.filter((b) => b.kind === key && !b.tap))
        for (let i = 0; i < 20_000; i++) {
          const v = templateVariant(x.q.templateKey!, x.q.params, LEVELS[i % 3], rng, m);
          if (v.prompt.match(/\d+/)?.[0] === number) return [{ ...x, v, kind }];
        }
      return [];
    };
    const chosen = kinds.flatMap((kind) => {
      if (kind.includes("@")) return withNumber(kind);
      if (kind.startsWith("id:")) return inBank.filter((x) => x.q.authoredKey === kind.slice(3));
      if (kind === "typed") return typed();
      if (kind === "pictures") return pictures();
      if (kind !== "fullest") return fullestOf(kind);
      const all = [...new Set(inBank.map((x) => x.kind))].flatMap(fullestOf);
      const made = all.filter((x) => !x.tap).sort((a, b) => fullness(b.v) - fullness(a.v));
      return [
        ...made.slice(0, 5),
        ...all.filter((x) => x.tap),
        most(inBank, (x) => longestWord(x.v)),
      ];
    });
    if (chosen.length === 0) throw new Error("None of these kinds for this grade.");
    const rounds: Round[] = [];
    for (const { kind, q, v } of chosen) {
      const near = (x: PracticeQuestion) => (x.objective.topicId === q.objective.topicId ? 0 : 1);
      const others = inBank
        .filter((x) => x.tap && x.kind === kind && x.q.id !== q.id)
        .map((x) => x.q)
        .sort((a, b) => near(a) - near(b));
      const five =
        q.source === "authored" ? [q, ...others.slice(0, 4)] : Array.from({ length: 5 }, () => q);
      const id = await createSession(db, child, q.objective.topicId, five, {
        size: five.length,
        activity: activity as Parameters<typeof createSession>[4]["activity"],
        inOrder: true,
        allowDraftContent: true,
        noHints: activity === "memory" || activity === "mastery",
      });
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
      const plan = s.plan as unknown as { items: object[]; firstTime: boolean };
      plan.firstTime = !!process.env.FIRST_TIME; // else no example over the question
      plan.items = plan.items.map((item, i) => {
        if (q.source !== "authored") return { ...item, variants: LEVELS.map(() => v) };
        return i === 0 ? { ...item, ...v } : item;
      });
      await db.practiceSession.update({
        where: { id: s.id },
        data: { plan: JSON.parse(JSON.stringify(plan)) },
      });
      rounds.push({ sessionId: s.id, kind, answer: v.answer });
    }
    console.log(JSON.stringify(rounds));
  } finally {
    await db.$disconnect();
  }
}
main();
