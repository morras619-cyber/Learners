/**
 * The child's own buddy, waving, for the home and a subject's invitation in the Soft Mint look:
 * public/mascots/<animal>-welcoming.webp, 400 px square, about 30 KB, see-through, cut straight at
 * the bottom so it stands behind a card. Made from Astra's approved pose, the same picture as the
 * phone's (mobile/assets/mascots/poses/<animal>/welcoming.webp). All ten buddies have one
 * (sketch-art.test.ts), so a child never sees another child's buddy or a stand-in.
 */
import { AVATAR_KEYS } from "@/lib/avatars";

/** One buddy's picture; only a key that is no buddy at all gets the lion. */
export function buddyArt(avatarKey: string) {
  const key = (AVATAR_KEYS as readonly string[]).includes(avatarKey) ? avatarKey : "lion";
  return { src: `/mascots/${key}-welcoming.webp`, width: 400, height: 400 };
}
