/**
 * Every door that opens a round comes here first (the practice page and the phone): a stored round
 * is put right (mend-round.ts), and no question comes twice in it (no-repeats.ts). What was
 * answered never changes. Any other child's round is left alone.
 */
import type { Db } from "@/db/client";
import { mendRound } from "./mend-round";
import { freshRound } from "./no-repeats";

export async function openRound(db: Db, learnerId: string, sessionId: string): Promise<boolean> {
  const mended = await mendRound(db, learnerId, sessionId);
  return (await freshRound(db, learnerId, sessionId)) || mended;
}
