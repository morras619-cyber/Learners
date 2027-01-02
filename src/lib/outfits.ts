/**
 * Dress-up for the child's animal. Items UNLOCK when the child's total XP reaches a milestone.
 * Nothing is bought or spent, so nothing can be lost; XP only ever goes up. Cosmetic only.
 * Hats are emoji drawn by the phone; backgrounds are colours. No downloads.
 */

export const HATS = [
  { key: "cap", label: "Cap", emoji: "🧢", xp: 20 },
  { key: "bow", label: "Bow", emoji: "🎀", xp: 40 },
  { key: "flower", label: "Flower", emoji: "🌸", xp: 70 },
  { key: "top-hat", label: "Top hat", emoji: "🎩", xp: 100 },
  { key: "crown", label: "Crown", emoji: "👑", xp: 150 },
  { key: "star", label: "Star", emoji: "🌟", xp: 200 },
  { key: "grad-cap", label: "Graduation cap", emoji: "🎓", xp: 300 },
] as const;

/** Tailwind classes are written out in full so the styles are included in the build. */
export const BACKGROUNDS = [
  { key: "sky", label: "Sky", className: "bg-sky-200", xp: 0 },
  { key: "sunshine", label: "Sunshine", className: "bg-yellow-200", xp: 0 },
  { key: "grass", label: "Grass", className: "bg-green-200", xp: 30 },
  {
    key: "sunset",
    label: "Sunset",
    className: "bg-gradient-to-b from-orange-300 to-pink-300",
    xp: 60,
  },
  { key: "ocean", label: "Ocean", className: "bg-gradient-to-b from-cyan-200 to-blue-400", xp: 90 },
  {
    key: "night",
    label: "Night sky",
    className: "bg-gradient-to-b from-indigo-900 to-violet-700",
    xp: 120,
  },
  {
    key: "rainbow",
    label: "Rainbow",
    className: "bg-gradient-to-br from-red-200 via-yellow-200 to-sky-300",
    xp: 250,
  },
] as const;

export type Hat = (typeof HATS)[number];
export type Background = (typeof BACKGROUNDS)[number];

export const hatFor = (key: string | null | undefined) => HATS.find((h) => h.key === key);
export const backgroundFor = (key: string | null | undefined) =>
  BACKGROUNDS.find((b) => b.key === key) ?? BACKGROUNDS[0];

/** Items that unlock when XP goes from `before` to `after` (for "New!" on the results screen). */
export function newlyUnlocked(before: number, after: number) {
  return [...HATS, ...BACKGROUNDS].filter((i) => i.xp > before && i.xp <= after);
}

/** The next thing to unlock, to show "40 more XP for the Bow". */
export function nextUnlock(xp: number) {
  return [...HATS, ...BACKGROUNDS].filter((i) => i.xp > xp).sort((a, b) => a.xp - b.xp)[0];
}
