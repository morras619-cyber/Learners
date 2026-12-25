/**
 * The Homework Helper on the phone (LE6.27): a thin door into the website's own helper
 * (src/homework/child.ts). Typed sums only. Every rule stays there: what it can help with, no help
 * while something the child must do alone is open, and no help with a sum in an open practice
 * round. The right answer never leaves the server, nothing the child types is stored or logged,
 * and using it is never evidence about the child.
 *
 * Only with the intelligent homepage switch and where drafts may be shown, like the website.
 */
import { z } from "zod";
import { displayTitle } from "@/components/kids/title";
import { getDb } from "@/db/client";
import { exampleFor, markFor, practiceTopic, readSum, type Refusal } from "@/homework/child";
import { MAX_INPUT } from "@/homework/read";
import { homeworkMessagesFor, type HomeworkMessages } from "@/i18n/homework";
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
const Ask = z.discriminatedUnion("do", [
  z.object({ do: z.literal("read"), sum }).strict(),
  z.object({ do: z.literal("example"), sum }).strict(),
  z
    .object({
      do: z.literal("answer"),
      sum,
      answer: z.string().max(24),
      tries: z.number().int().min(0).max(99),
    })
    .strict(),
]);

/** The signs a phone's number keyboard may not have, for the grades that use them (as the web). */
export const homeworkSigns = (grade: number, of: string) => [
  "+",
  "−",
  ...(grade >= 2 ? ["×"] : []),
  ...(grade >= 3 ? ["÷"] : []),
  ...(grade >= 4 ? ["/", ` ${of} `] : []),
  ...(grade >= 6 ? ["%", ","] : []),
];

const refusal = (why: Refusal, h: HomeworkMessages) =>
  why === "later_grade"
    ? h.laterGrade
    : why === "check_open"
      ? h.checkOpen
      : why === "in_practice"
        ? h.inPractice
        : h.problem[why];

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
  return mobileJson({
    version: VERSION,
    words: {
      ...{ ask, extraKeys, read, isThis, yes, no, exampleTitle, showAnother, exampleWhy },
      ...{ yourTurn, answer, whole, top, bottom, leftOver, check, another, practise },
    },
    signs: homeworkSigns(gradeNumber, h.of),
    maxLength: MAX_INPUT,
    // The help is a draft until a teacher has reviewed it.
    showsDraft: true,
  });
}

/**
 * POST homework {do, sum, ...}: "read" gives the sum back to confirm, "example" one like it with
 * other numbers (and a topic to practise), "answer" says whether the child's own answer is right.
 * `ok: false` with kind words when the helper cannot help with this now.
 */
export async function mobileHomeworkAsk(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const input = Ask.safeParse(await mobileBody(request));
  if (!input.success) return mobileJson({ error: "invalid_request" }, 400);
  const db = getDb();
  const learner = auth.session.learner;
  const no = (why: Refusal) =>
    mobileJson({
      version: VERSION,
      ok: false,
      say: refusal(why, homeworkMessagesFor(learner.language)),
    });

  const ask = input.data;
  if (ask.do === "read") {
    const r = await readSum(db, learner, ask.sum, opts);
    if (!r.ok) return no(r.why);
    return mobileJson({ version: VERSION, ok: true, shown: r.shown, answer: r.answer });
  }
  if (ask.do === "example") {
    const r = await exampleFor(db, learner, ask.sum, { ...opts, rng: Math.random });
    if (!r.ok) return no(r.why);
    const topic = await practiceTopic(db, learner, ask.sum, opts);
    return mobileJson({
      version: VERSION,
      ok: true,
      prompt: r.prompt,
      steps: r.steps.map(stepOf),
      topic: topic && { id: topic.id, title: displayTitle(topic.title) },
    });
  }
  const r = await markFor(db, learner, ask, opts);
  if (!r.ok) return no(r.why);
  // Named one by one, so nothing the helper may add later slips through to the phone.
  return mobileJson({
    version: VERSION,
    ok: true,
    status: r.status,
    say: r.say,
    show: r.status === "wrong" ? (r.show ?? null) : null,
    finished: r.status === "right" || (r.status === "wrong" && r.last),
  });
}
