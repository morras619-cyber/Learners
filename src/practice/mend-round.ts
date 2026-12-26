/**
 * A round keeps its questions from the moment it starts. A round started before fair-draw.ts can
 * still hold a question with two true choices. When the round is opened, the extra true choice of
 * each question that is not answered yet becomes a wrong one, in the same place in the list. The
 * question, the right answer, the order and the marking stay the same.
 *
 * Answers already given are never touched: what was marked then stays as it was recorded.
 *
 * Every door that opens a round comes here, so this is also where no-repeats.ts makes sure that no
 * question comes twice.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import type { Messages } from "@/i18n/en";
import { toLanguage } from "@/i18n/languages";
import { freshRound } from "./no-repeats";
import { digitOfPrompt, widerNames } from "./one-true";
import { shortDecimal } from "./maths/kit";
import type { Visual } from "./visuals";

type Stored = { prompt?: string; choices?: string[]; answer?: string; visual?: Visual };

/** The choices with every extra true one replaced, or null when nothing has to change. */
export function mendedChoices(key: string | undefined, q: Stored, m: Messages): string[] | null {
  const { choices, answer, prompt = "" } = q;
  if (!choices || answer === undefined) return null;
  let alsoTrue: string[] = [];
  let spare: string[] = [];
  if (key === "decimal-place-value") {
    const { digit, number } = digitOfPrompt(prompt);
    const [whole, part = ""] = number.split(",");
    const worth = (place: number) => shortDecimal(Number(digit) * 10 ** (6 - place), 6);
    const places = [3, 2, 1, 0, -1, -2, 4, -3, 5];
    const at = (p: number) => (p > 0 ? part[p - 1] : whole[whole.length - 1 + p]);
    alsoTrue = places.filter((p) => at(p) === digit).map(worth);
    spare = places.filter((p) => at(p) !== digit).map(worth);
  } else if (key === "name-shape" || key === "circle-part") {
    alsoTrue = widerNames(q.visual, m);
    spare = Object.values(
      key === "circle-part"
        ? m.mq.circlePart
        : { a: m.mq.shapeName.triangle, b: m.mq.shapeName.hexagon, c: m.mq.shapeName.pentagon },
    );
  }
  spare = spare.filter((c) => c !== answer && !choices.includes(c) && !alsoTrue.includes(c));
  const mended = choices.map((c) =>
    c !== answer && alsoTrue.includes(c) ? (spare.shift() ?? c) : c,
  );
  return mended.some((c, i) => c !== choices[i]) ? mended : null;
}

type Slot = Stored & { templateKey?: string; variants?: Stored[] };
type Plan = { items?: Slot[]; language?: string; pending?: { index: number; twin?: Slot } };

/** Mend what this child still has to answer in this round. Any other child's round is left alone. */
export async function mendRound(db: Db, learnerId: string, sessionId: string): Promise<boolean> {
  const mended = await oneTrueChoice(db, learnerId, sessionId);
  return (await freshRound(db, learnerId, sessionId)) || mended;
}

async function oneTrueChoice(db: Db, learnerId: string, sessionId: string): Promise<boolean> {
  if (!z.uuid().safeParse(sessionId).success) return false;
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return false;
  const plan = structuredClone(s.plan) as unknown as Plan;
  const m = messagesFor(toLanguage(plan.language));
  let changed = false;
  const mend = (key: string | undefined, q: Stored) => {
    const choices = mendedChoices(key, q, m);
    if (!choices) return;
    q.choices = choices;
    changed = true;
  };
  (plan.items ?? []).forEach((slot, i) => {
    if (i < s._count.attempts && i !== plan.pending?.index) return;
    for (const q of slot.variants ?? [slot]) mend(slot.templateKey, q);
  });
  if (plan.pending?.twin) mend(plan.pending.twin.templateKey, plan.pending.twin);
  if (!changed) return false;
  // Only if nothing else changed the round in the meantime (as in session.ts).
  const r = await db.practiceSession.updateMany({
    where: {
      id: sessionId,
      learnerProfileId: learnerId,
      plan: { equals: s.plan as Prisma.InputJsonValue },
    },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
  return r.count === 1;
}
