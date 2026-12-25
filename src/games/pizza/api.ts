/**
 * The one door into a Pizza Shop game, shared by the phone route (/api/mobile/v1/pizza) and the
 * website's server action. The game itself (in a web view or an iframe) never talks to the
 * server: it passes small messages to the app around it, which adds the child's sign-in and
 * calls this. Every message is checked here with zod; anything else is refused.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { rewardsHidden } from "@/lib/calm-rewards";
import {
  answerOrder,
  chooseSkin,
  claimBonus,
  gameView,
  helpOrder,
  lastCheckResult,
  ORDERS_PER_GAME,
  serveOrder,
  SKINS,
  startCheck,
  startGame,
  type Skin,
} from "./game";

const gameId = z.uuid();
const slot = z
  .number()
  .int()
  .min(0)
  .max(ORDERS_PER_GAME - 1);

export const PizzaCall = z.discriminatedUnion("op", [
  z.object({ op: z.literal("start"), topicId: z.uuid().nullable().optional() }).strict(),
  z.object({ op: z.literal("view"), gameId }).strict(),
  // A choice for a question card, or the number made in the kitchen (game.ts checks which).
  z
    .object({
      op: z.literal("answer"),
      gameId,
      slot,
      choiceId: z.enum(["a", "b", "c", "d"]).optional(),
      value: z.number().int().optional(),
    })
    .strict(),
  z.object({ op: z.literal("help"), gameId, slot }).strict(),
  z.object({ op: z.literal("served"), gameId, slot }).strict(),
  z.object({ op: z.literal("check"), gameId }).strict(),
  z
    .object({
      op: z.literal("skin"),
      gameId,
      skin: z.enum(Object.keys(SKINS) as [Skin, ...Skin[]]),
    })
    .strict(),
]);
export type PizzaCallInput = z.infer<typeof PizzaCall>;

type Learner = { id: string; gradeNumber: number; language?: string };
type Opts = {
  allowDraftContent: boolean;
  now?: Date;
  /** The phone opens ordinary practice itself, so the offer to practise is checked harder. */
  phone?: boolean;
};

/** Run one game message for the signed-in child. Returns a status and a small JSON body. */
export async function pizzaCall(db: Db, learner: Learner, raw: unknown, opts: Opts) {
  const input = PizzaCall.safeParse(raw);
  if (!input.success) return { status: 400, body: { error: "invalid_request" } };
  const call = input.data;
  const now = opts.now ?? new Date();
  const view = async (id: string, extra: object = {}) => {
    // A finished check: its double stars are given (once) the next time the game is looked at.
    await claimBonus(db, learner, id, now);
    const v = await gameView(db, learner, id, now, { phone: opts.phone });
    return v
      ? { status: 200, body: { ...v, ...extra } }
      : { status: 404, body: { error: "not_found" } };
  };
  // LE1.09: with the intelligent homepage no star is shown or sent; each is still recorded.
  const calm = rewardsHidden();
  /** How the last check went. Calm: passed or not, no bonus; a good one is not sent to the phone,
   * whose packed game would answer it with "Keep practising" (game.ts, calmCheck). */
  const said = ({ passed, ...r }: NonNullable<Awaited<ReturnType<typeof lastCheckResult>>>) =>
    !calm ? { previous: r } : opts.phone && passed ? {} : { previous: { ...r, bonus: 0, passed } };
  switch (call.op) {
    case "start": {
      const previous = await lastCheckResult(db, learner, now);
      const started = await startGame(db, learner, call.topicId ?? null, opts);
      if (!started) return { status: 404, body: { error: "not_available" } };
      return view(started.gameId, {
        resumed: started.resumed,
        ...(previous && said(previous)),
      });
    }
    case "view":
      return view(call.gameId);
    case "answer":
    case "help":
    case "served": {
      const body = {
        gameId: call.gameId,
        slot: call.slot,
        ...(call.op === "answer" && call.choiceId !== undefined ? { choiceId: call.choiceId } : {}),
        ...(call.op === "answer" && call.value !== undefined ? { value: call.value } : {}),
      };
      const result =
        call.op === "answer"
          ? await answerOrder(db, learner, body)
          : call.op === "help"
            ? await helpOrder(db, learner, body)
            : await serveOrder(db, learner, body, now);
      if ("error" in result)
        return { status: result.error === "not_found" ? 404 : 409, body: result };
      return view(call.gameId, {
        result:
          calm && "stars" in result ? { ...result, stars: 0, reachedDailyCap: false } : result,
      });
    }
    case "check": {
      const sessionId = await startCheck(db, learner, call.gameId, opts);
      return sessionId
        ? { status: 200, body: { sessionId } }
        : { status: 409, body: { error: "not_offered" } };
    }
    case "skin": {
      const result = await chooseSkin(db, learner, { gameId: call.gameId, skin: call.skin });
      if ("error" in result)
        return { status: result.error === "not_found" ? 404 : 409, body: result };
      return view(call.gameId);
    }
  }
}
