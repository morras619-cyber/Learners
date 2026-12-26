/**
 * The phone's Pizza Shop route (founder, 18 December 2026). A thin door: it checks the phone's
 * child session and passes the game's message to src/games/pizza/api.ts, which validates it.
 */
import { getLearnerDb } from "@/db/learner-db";
import { pizzaCall } from "@/games/pizza/api";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";

/** POST pizza {op, ...}: start, view, answer, help, served, check or skin. */
export async function mobilePizza(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  if (!getConfig().pizzaShop) return mobileJson({ error: "not_found" }, 404);
  const { status, body } = await pizzaCall(
    getLearnerDb(),
    auth.session.learner,
    await mobileBody(request),
    {
      allowDraftContent: getConfig().allowDraftContent,
      phone: true,
    },
  );
  return mobileJson(body, status);
}
