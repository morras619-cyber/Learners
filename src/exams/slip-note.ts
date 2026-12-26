/**
 * When a parent may read "This looks like a spelling slip of ..." (audit WMI3, item B2).
 *
 * The marking code (questions/written.ts) notes every typed answer that is one letter away from
 * an accepted answer. That is not always a spelling slip: "Precious dances at school." is the
 * question copied, "worse" is another form than "worst", and "35 minutes" is not "36 minutes".
 * Beside the note stands that school memos take no mark off for spelling, so a wrong note can
 * push a parent towards a wrong mark. This only decides whether the note is SHOWN. No mark, no
 * accepted answer and nothing stored is changed.
 */
import type { Db } from "@/db/client";
import { LANGUAGE_SUBJECTS } from "@/questions/formats";
import { tidy } from "@/questions/written";

/**
 * Language structures and conventions is part 04 of every language subject's plan
 * ("ENGHL-G7-T2-04-02-W2"): there the form of the word IS what is asked.
 */
const isLanguageStructure = (key: string) => {
  const [subject, , , part] = key.split("-");
  return subject in LANGUAGE_SUBJECTS && part === "04";
};

/** Which of these stored questions test the language itself. One no longer stored counts too. */
export async function testsLanguageItself(db: Db, questionIds: string[]): Promise<Set<string>> {
  if (questionIds.length === 0) return new Set();
  const found = await db.question.findMany({
    where: { id: { in: questionIds } },
    select: { id: true, authoredKey: true },
  });
  const keys = new Map(found.map((q) => [q.id, q.authoredKey]));
  return new Set(
    questionIds.filter((id) => {
      const key = keys.get(id);
      return !key || isLanguageStructure(key);
    }),
  );
}

const words = (text: string) =>
  ` ${tidy(text)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;
const digits = (text: string) => text.replace(/\P{N}/gu, "");

/**
 * Words that are one letter away from an accepted answer and mean something else. Checked by
 * hand against the accepted answers (AI, not a language teacher), so it is a list and not a
 * proof: another real word can still get the note.
 */
const NUMBER_WORDS =
  "one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty sixty seventy eighty ninety hundred een twee drie vier vyf ses sewe agt nege tien elf twaalf twintig dertig veertig vyftig sestig sewentig tagtig negentig honderd";
const OTHER_WORDS =
  "not now hot she he his her this cold gold old hold told sold goal cool coil oil soil boy price prize nice ice mice clock lightning fighting ward low slow pear sure cure pride rise hour your tree leave loaf deaf lead dead bread polar solar vertebrae vertebrate decomposed decomposer lower tower java dies " +
  "nie nee hy sy my jy drie dier dief diep wie koud goud goed hout woud oud god hand land sand tand wand rand aand klank plank bank koel koop koek skool pool kaap krap slap suiker suiwer suider huil vuil water kater hoed hoek dag dak dam";
const MEANS_OTHERWISE = new Set(`${NUMBER_WORDS} ${OTHER_WORDS}`.split(" "));

/** One letter out by accident: not words of the question itself, and never another number. */
export function isRealSlip(a: { prompt: string; given: string; nearMiss: string | null }) {
  if (!a.nearMiss) return false;
  if (digits(a.given) !== digits(a.nearMiss)) return false;
  const near = words(a.nearMiss).split(" ");
  if (
    words(a.given)
      .split(" ")
      .some((w) => MEANS_OTHERWISE.has(w) && !near.includes(w))
  )
    return false;
  return !words(a.prompt).includes(words(a.given));
}
