/**
 * The one door for a child's answer in a practice test, website and phone (audit WMI3, item B4).
 *
 * submitTestAnswer (practice-test.ts, part of the content version) checks, marks and stores the
 * answer with its signs written as words ("2 per cent"). Then the child's own typing ("2%") is
 * put back, so that child and parent read what was really written. If that second step ever
 * fails, the answer in words stays: nothing is lost and no mark depends on it.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { readTyped, type WrittenView } from "@/questions/written";
import { refusalLine } from "@/i18n/typed-answer";
import { inWords, isTelephone, refusal } from "@/questions/typed-signs";
import {
  sameStoredTestAnswer,
  submitTestAnswer,
  testView,
  type TestAnswerResult,
} from "./practice-test";

/** As the test page knows it, with one short line saying what a refused answer needs. */
export type TypedAnswerResult = TestAnswerResult & { line?: string | null };

type Input = Parameters<typeof submitTestAnswer>[2];
const oneLine = (view: WrittenView) => view.format !== "written";

/** Tidied like readTyped tidies, but with the child's own signs. */
const asTyped = (raw: string, view: WrittenView) =>
  raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(oneLine(view) ? /\s+/g : /[ \t]+/g, " ")
    .replace(/\u00A0/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

export async function submitTypedAnswer(
  db: Db,
  learnerId: string,
  input: Input,
): Promise<TypedAnswerResult> {
  if (!z.uuid().safeParse(input.testId).success) return submitTestAnswer(db, learnerId, input);
  // Only this child's own test (testView checks), and only its current question.
  const view = await testView(db, learnerId, input.testId);
  const written = view?.index === input.index ? view.current?.written : null;
  if (!written || written.format === "on_paper") return submitTestAnswer(db, learnerId, input);
  const typed = asTyped(input.answer, written);
  const no = (reason: Extract<TestAnswerResult, { ok: false }>["reason"]) => ({
    ok: false as const,
    reason,
    line: refusalLine(refusal(reason, typed), written.language),
  });
  if ([...typed].length > written.maxLength) return no("too_long");
  if (isTelephone(typed)) return no("long_number");
  const words = inWords(typed, written.language, oneLine(written));
  const result = await submitTestAnswer(db, learnerId, { ...input, answer: words });
  if (!result.ok) return no(result.reason);
  const read = readTyped(words, written.format);
  if (read.ok && read.text !== typed) {
    await db.practiceTestAnswer
      .updateMany({
        where: {
          practiceTestId: input.testId,
          practiceTest: { learnerProfileId: learnerId },
          questionIndex: input.index,
          answerGiven: read.text,
        },
        data: { answerGiven: typed },
      })
      .catch(() => null);
  }
  return result;
}

/** The same answer sent again after a lost reply: compared with what the child typed, too. */
export async function sameTypedAnswer(db: Db, learnerId: string, input: Input) {
  const same = await sameStoredTestAnswer(db, learnerId, input);
  if (same || !z.uuid().safeParse(input.testId).success) return same;
  const row = await db.practiceTestAnswer.findFirst({
    where: {
      practiceTestId: input.testId,
      questionIndex: input.index,
      practiceTest: { learnerProfileId: learnerId },
    },
    select: {
      answerGiven: true,
      shown: true,
      practiceTest: { select: { completedAt: true, questionCount: true } },
    },
  });
  const typed = (row?.shown as { written?: unknown } | undefined)?.written;
  const flat = (x: string) => x.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!row || !typed || row.answerGiven === "" || flat(row.answerGiven) !== flat(input.answer))
    return null;
  const { completedAt, questionCount } = row.practiceTest;
  return { finished: completedAt !== null && questionCount === input.index + 1 };
}
