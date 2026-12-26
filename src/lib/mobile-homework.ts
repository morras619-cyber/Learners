/**
 * The Homework Helper on the phone (LE6.27): a thin door into the website's own helper
 * (src/homework/child.ts). Typed sums only. Every rule stays there: what it can help with, no help
 * while something the child must do alone is open, and no help with a sum in an open practice
 * round. The right answer never leaves the server, nothing the child types is stored or logged,
 * and using it is never evidence about the child.
 *
 * An app that sends `version: 2` also gets the newer kinds (a word sum in parts, < > =, numbers below
 * 0), the picture data of each step, the app's own lesson, a fresh sum and the repeat within one
 * visit. An older app keeps exactly the answers it knows: a kind it has no boxes for is refused
 * with kind words. The reply itself stays version 1, which older apps check for.
 *
 * Only with the intelligent homepage switch and where drafts may be shown, like the website.
 */
import { z } from "zod";
import { childTopicName } from "./topic-name";
import { getLearnerDb } from "@/db/learner-db";
import {
  exampleFor,
  freshFor,
  lessonFor,
  markFor,
  practiceTopic,
  readSum,
  type Refusal,
} from "@/homework/child";
import { formsFor } from "@/homework/forms";
import type { AnswerKind } from "@/homework/help";
import { openDoor } from "@/homework/open-check";
import { MAX_INPUT } from "@/homework/read";
import { signsFor } from "@/homework/signs";
import { REPEAT_FROM } from "@/homework/visit";
import { homeworkMessagesFor, type HomeworkMessages } from "@/i18n/homework";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { homeworkNextFor } from "@/i18n/homework-next";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import type { Step } from "@/practice/tutor";

const VERSION = 1;

// One character more than the limit, so a sum that is too long gets its own kind message.
const sum = z
  .string()
  .max(600)
  .transform((s) => s.slice(0, MAX_INPUT + 1));
/** Sent by an app that knows the newer kinds. */
const version = z.literal(2).optional();
const Ask = z.discriminatedUnion("do", [
  z.object({ do: z.literal("read"), sum, version }).strict(),
  z.object({ do: z.literal("example"), sum, version }).strict(),
  z
    .object({
      do: z.literal("fresh"),
      sum,
      seen: z.array(z.string().max(300)).max(50),
      version,
    })
    .strict(),
  z
    .object({
      do: z.literal("answer"),
      sum,
      answer: z.string().max(24),
      tries: z.number().int().min(0).max(99),
      // How many sums of this kind went wrong in this visit, this one included: counted by the
      // open screen only, never stored (LE6.18).
      missed: z.number().int().min(0).max(99).optional(),
      version,
    })
    .strict(),
]);

/** Answer boxes every app version has. */
const FIRST_KINDS: readonly AnswerKind[] = ["whole", "remainder", "fraction", "decimal"];

const refusal = (why: Refusal, h: HomeworkMessages) =>
  why === "later_grade"
    ? h.laterGrade
    : why === "check_open"
      ? h.checkOpen
      : why === "in_practice"
        ? h.inPractice
        : h.problem[why];

/** Taking away in Grade 7 has a − button now; an older app keeps the plain box it had. */
const boxFor = (r: { answer: AnswerKind; kind: string }, newer: boolean): AnswerKind =>
  !newer && r.kind === "subtract" ? "whole" : r.answer;

/** A step's words, and its lines of numbers where the picture is only lines of numbers. */
const stepOf = ({ say, scene }: Step) => ({
  say,
  lines: scene.kind === "lines" ? scene.lines.map((line) => line.map((t) => t.text).join(" ")) : [],
});

function open() {
  const { intelligentHome, allowDraftContent } = getConfig();
  return intelligentHome && allowDraftContent ? { allowDraftContent } : null;
}
const notAvailable = () => mobileJson({ error: "not_available" }, 404);

/** GET homework: the page's words in the child's language, and the signs for the child's grade. */
export async function mobileHomework(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  if (!open()) return notAvailable();
  const { language, gradeNumber } = auth.session.learner;
  const h = homeworkMessagesFor(language);
  const { ask, extraKeys, read, isThis, yes, no, exampleTitle, showAnother, exampleWhy } = h;
  const { yourTurn, answer, whole, top, bottom, leftOver, check, another, practise } = h;
  const k = homeworkKindsFor(language);
  const { pickTitle, back, know, mustFind, choose, look, which, minus, lesson, repeat } = k;
  const { tryNew, alone, aloneNote, showOne, didAlone } = homeworkNextFor(language);
  return mobileJson({
    version: VERSION,
    words: {
      ...{ ask, extraKeys, read, isThis, yes, no, exampleTitle, showAnother, exampleWhy },
      ...{ yourTurn, answer, whole, top, bottom, leftOver, check, another, practise },
    },
    signs: signsFor(gradeNumber, h.of),
    maxLength: MAX_INPUT,
    // For version 2: questions picked in parts, sent as "#kind:value:value" (forms.ts).
    forms: formsFor(gradeNumber, language),
    moreWords: {
      ...{ pickTitle, back, know, mustFind, choose, look, isThisQuestion: k.isThis, which, minus },
      ...{ lesson, repeat, tryNew, alone, aloneNote, showOne, didAlone },
    },
    // From Grade 3 sharing may leave something over (in a word sum; from Grade 4 in any sum).
    leftOver: gradeNumber >= 3,
    // The help is a draft until a teacher has reviewed it.
    showsDraft: true,
  });
}

/**
 * POST homework {do, sum, ...}: "read" gives the sum back to confirm, "example" one like it with
 * other numbers (and a topic to practise), "answer" says whether the child's own answer is right.
 * "fresh" gives a new one to do alone (null when there is none left).
 * `ok: false` with kind words when the helper cannot help with this now.
 */
export async function mobileHomeworkAsk(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const input = Ask.safeParse(await mobileBody(request));
  if (!input.success) return mobileJson({ error: "invalid_request" }, 400);
  const db = getLearnerDb();
  const learner = auth.session.learner;
  const no = async (why: Refusal) => {
    // What is still open, and the button back to it: only when it can be finished now.
    const door = why === "check_open" ? await openDoor(db, learner, opts) : null;
    return mobileJson({
      version: VERSION,
      ok: false,
      say: door?.say ?? refusal(why, homeworkMessagesFor(learner.language)),
      ...(door && {
        open: {
          kind: door.kind,
          id: door.id,
          topicId: door.topicId,
          subjectCode: door.subjectCode,
          label: door.label,
        },
      }),
    });
  };

  const ask = input.data;
  const newer = ask.version === 2;
  // An older app has no boxes for this answer.
  const older = async (question: string) => {
    if (newer) return null;
    const r = await readSum(db, learner, question, opts);
    return r.ok && !FIRST_KINDS.includes(boxFor(r, false)) ? no("not_yet") : null;
  };
  if (ask.do === "read") {
    const r = await readSum(db, learner, ask.sum, opts);
    if (!r.ok) return no(r.why);
    const { shown, kind } = r;
    const answer = boxFor(r, newer);
    if (!newer && !FIRST_KINDS.includes(answer)) return no("not_yet");
    return mobileJson({
      version: VERSION,
      ok: true,
      shown,
      answer,
      ...(newer ? { kind } : {}),
    });
  }
  const refused = await older(ask.sum);
  if (refused) return refused;
  if (ask.do === "fresh") {
    const r = await freshFor(db, learner, ask, { ...opts, rng: Math.random });
    if (r && !r.ok) return no(r.why);
    const fresh = r && { sum: r.sum, shown: r.shown, answer: r.answer };
    return mobileJson({ version: VERSION, ok: true, fresh });
  }
  if (ask.do === "example") {
    const r = await exampleFor(db, learner, ask.sum, { ...opts, rng: Math.random });
    if (!r.ok) return no(r.why);
    const topic = await practiceTopic(db, learner, ask.sum, opts);
    return mobileJson({
      version: VERSION,
      ok: true,
      prompt: r.prompt,
      steps: r.steps.map((s) => (newer ? { ...stepOf(s), scene: s.scene } : stepOf(s))),
      topic: topic && { id: topic.id, title: childTopicName(learner)(topic.title) },
      ...(newer ? { lesson: await lessonFor(db, learner, ask.sum, opts) } : {}),
    });
  }
  const r = await markFor(db, learner, ask, opts);
  if (!r.ok) return no(r.why);
  // The same kind again within this visit: the topic to practise, unless the Brain rests it.
  const again = newer && r.status === "wrong" && (ask.missed ?? 0) >= REPEAT_FROM;
  const topic = again ? await practiceTopic(db, learner, ask.sum, opts) : null;
  // Named one by one, so nothing the helper may add later slips through to the phone.
  return mobileJson({
    version: VERSION,
    ok: true,
    status: r.status,
    say: r.say,
    show: r.status === "wrong" ? (r.show ?? null) : null,
    finished: r.status === "right" || (r.status === "wrong" && r.last),
    ...(newer
      ? {
          repeat: topic && {
            say: homeworkKindsFor(learner.language).repeat,
            topic: { id: topic.id, title: childTopicName(learner)(topic.title) },
          },
        }
      : {}),
  });
}
