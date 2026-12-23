"use server";

import { getDb } from "@/db/client";
import { pizzaCall } from "@/games/pizza/api";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";

/**
 * The website's door for the Pizza Shop game's messages: the same checked call as the phone's
 * route (src/games/pizza/api.ts), for the signed-in child only.
 */
export async function pizzaAction(raw: unknown) {
  const { learner } = await requireChild();
  const cfg = getConfig();
  if (!cfg.pizzaShop) return { status: 404, body: { error: "not_found" } };
  return pizzaCall(getDb(), learner, raw, { allowDraftContent: cfg.allowDraftContent });
}
