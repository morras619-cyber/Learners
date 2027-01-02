/**
 * "Show me first" on a topic (practice/lesson-first.ts). When the planner has a way of helping for
 * this topic now, the round begins in that way, so the button and the invitation always open the
 * same thing; otherwise it is the ordinary lesson-first round. The website and the phone both start
 * it here. Give the signed-in child and their own phone or browser.
 */
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { FOR_THE_CHILD } from "@/practice/brain-states";
import { startHelpRound } from "@/practice/help-round";
import { startWithLesson } from "@/practice/lesson-first";
import type { RoundSize } from "@/practice/session";
import { hardParts } from "./difficulty";
import { parentOf, topicHelp } from "./home";
import { challengeRests } from "./practice-rests";
import { otherWayAbout } from "./skill-check";

type Child = Parameters<typeof topicHelp>[2] & Parameters<typeof startWithLesson>[1];

export async function startLessonRound(
  db: Db,
  deviceId: string,
  child: Child,
  topicId: string,
  opts: {
    allowDraftContent: boolean;
    now?: Date;
    size?: RoundSize;
    /** The parts a test asks (study-round.ts): never goes on with a round that asks others. */
    only?: readonly string[];
  },
): Promise<string | null> {
  const { size, only, ...rest } = opts;
  const now = opts.now ?? new Date();
  // As on the page (rested-opts.ts): rests count where the intelligent homepage is on.
  const rests: { resting?: ReadonlySet<string>; heldObjectives?: ReadonlySet<string> } = getConfig()
    .intelligentHome
    ? await challengeRests(db, child, { topicId }, { ...rest, now })
    : {};
  const help = await topicHelp(db, deviceId, child, topicId, { ...rest, now });
  const parentId = help?.way && (await parentOf(db, deviceId));
  if (help?.way && parentId) {
    const own = await getChild(db, parentId, child.id);
    const hard = await hardParts(db, own, topicId, { ...rest, ...FOR_THE_CHILD, now });
    // After a check alone that did not go well enough: the same skill again, in another way. Where
    // nothing is hard by itself, only that check says what the round is about (skill-check.ts).
    const other = await otherWayAbout(db, own, topicId, { ...rest, now });
    // Where something is hard, only the parts that check could ask: an easier part is no other way.
    const both = new Set([...hard.objectives].filter((id) => other?.objectives.has(id)));
    const { objectives, missed } =
      both.size > 0 ? { ...hard, objectives: both } : (hard.objectives.size === 0 && other) || hard;
    const id = await startHelpRound(db, child, topicId, help.way, objectives, {
      ...rest,
      ...rests,
      missed,
      skill: other?.skill,
      only,
      now,
    });
    if (id) return id;
  }
  if (rests.resting?.has(topicId)) return null;
  return startWithLesson(db, child, topicId, { ...rest, ...rests, now, size });
}
