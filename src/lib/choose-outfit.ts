/** Saving a child's dress-up choice (server only). The catalogue is in outfits.ts. */
import { z } from "zod";
import type { Db } from "@/db/client";
import { totalXp } from "@/practice/session";
import { backgroundFor, BACKGROUNDS, hatFor, HATS } from "./outfits";

const OutfitInput = z.object({
  hat: z.union([z.enum(HATS.map((h) => h.key) as [string, ...string[]]), z.literal("none")]),
  background: z.enum(BACKGROUNDS.map((b) => b.key) as [string, ...string[]]),
});

export class LockedItemError extends Error {}

/** Change THIS child's outfit. Only unlocked items are allowed (checked here, on the server). */
export async function chooseOutfit(db: Db, learnerId: string, input: unknown) {
  const { hat, background } = OutfitInput.parse(input);
  const xp = await totalXp(db, learnerId);
  const h = hat === "none" ? undefined : hatFor(hat);
  const b = backgroundFor(background);
  if ((h && h.xp > xp) || b.xp > xp) throw new LockedItemError("Not unlocked yet");
  await db.learnerProfile.update({
    where: { id: learnerId },
    data: { outfitHat: h?.key ?? null, outfitBackground: b.key },
  });
}
