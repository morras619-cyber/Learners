/**
 * How a card in a word lesson looks after a tap. The card Wraggies talks about is always the one
 * with the thick edge. A card with a mark also gets a sign (tick or cross), never colour alone.
 */
export type Look = { classes: string; sign: "✓" | "✗" | null };

export function cardLook(
  card: { fits: boolean; mark?: "yes" | "no" },
  tapped: boolean,
  now: boolean,
): Look {
  if (!tapped) return { classes: "", sign: null };
  const edge = now ? "ring-4! ring-brand-teal!" : "";
  if (card.mark === "no") return { classes: `bg-orange-100! ${edge}`, sign: "✗" };
  if (card.mark === "yes") return { classes: `bg-yellow-100! ${edge}`, sign: "✓" };
  if (card.fits) return { classes: `bg-yellow-100! ${edge || "ring-brand-teal!"}`, sign: null };
  return { classes: now ? edge : "opacity-60 ring-dashed", sign: null };
}
