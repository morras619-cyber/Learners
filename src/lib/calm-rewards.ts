/**
 * LE1.09, LE7.17, LE7.18: with the intelligent homepage switch (INTELLIGENT_HOME, off by default
 * and refused in production) the new experience has no reward economy: no XP line, nothing to
 * "unlock" and no bought hats or backgrounds. This only HIDES. XP is still given and every stored
 * choice stays exactly as it was (open question 320), so switching off shows it all again.
 * What a child really showed (a topic star, the "Never gave up" sticker) is not a reward economy
 * and is still shown.
 */
import { getConfig } from "./config";

export const rewardsHidden = () => getConfig().intelligentHome;

/** The XP a screen may show for an activity; 0 means "show no XP line" on the website and phone. */
export const shownXp = (earned: number) => (rewardsHidden() ? 0 : earned);

type Dressed = {
  avatarKey: string;
  outfitHat: string | null;
  outfitBackground: string | null;
};

/** The child's own buddy as the screens draw it; without bought items when rewards are hidden. */
export function buddyOf(learner: Dressed) {
  const hidden = rewardsHidden();
  return {
    avatarKey: learner.avatarKey,
    hat: hidden ? null : learner.outfitHat,
    background: hidden ? null : learner.outfitBackground,
  };
}
