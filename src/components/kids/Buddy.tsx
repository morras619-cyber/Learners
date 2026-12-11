/**
 * The child's animal, wearing their dress-up choices. It bobs gently, jumps for joy on a
 * right answer, tilts its head thoughtfully after a mistake and cheers with its arms up for a
 * finished mission, a level up or a new outfit (Stage 37). It shows the founder's face picture
 * (normal, or excited for a right answer or a cheer; 11 December 2026).
 * Phones set to "reduce motion" see it standing still.
 */
import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import type { Mood } from "@/components/kids/animals/kit";
import { backgroundFor, hatFor } from "@/lib/outfits";

export type BuddyMood = Mood;

/** Circle size, drawing size and hat size, in CSS pixels. */
const SIZES = {
  xs: { box: "h-12 w-12", px: 40, hat: 20 },
  sm: { box: "h-20 w-20", px: 68, hat: 30 },
  md: { box: "h-24 w-24", px: 84, hat: 36 },
  lg: { box: "h-36 w-36", px: 128, hat: 60 },
};

export function Buddy({
  avatarKey,
  hat,
  background,
  mood = "idle",
  size = "md",
}: {
  avatarKey: string;
  hat?: string | null;
  background?: string | null;
  mood?: BuddyMood;
  size?: keyof typeof SIZES;
}) {
  const s = SIZES[size];
  const h = hatFor(hat);
  return (
    <div
      className={`relative flex items-center justify-center rounded-full ${s.box} ${backgroundFor(background).className}`}
      aria-hidden
      data-animal={avatarKey}
      data-mood={mood}
    >
      {/* `key` restarts the animation each time the mood changes */}
      <span key={mood} className={`relative block leading-none buddy-${mood}`}>
        <AnimalArt animal={avatarKey} mood={mood} px={s.px} face />
        {h && (
          <span
            className="absolute left-1/2 -translate-x-1/2 leading-none"
            style={{ top: Math.round(s.px * 0.3 - s.hat), fontSize: s.hat }}
          >
            {h.emoji}
          </span>
        )}
      </span>
    </div>
  );
}

/** A little burst of stars around the buddy (for right answers). */
export function StarBurst() {
  const stars = [
    { dx: "-70px", dy: "-50px" },
    { dx: "70px", dy: "-55px" },
    { dx: "-85px", dy: "10px" },
    { dx: "85px", dy: "5px" },
    { dx: "0px", dy: "-85px" },
  ];
  return (
    <span
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      aria-hidden
    >
      {stars.map((st, i) => (
        <span
          key={i}
          className="star-pop absolute text-3xl"
          style={{
            ["--dx" as string]: st.dx,
            ["--dy" as string]: st.dy,
            animationDelay: `${i * 60}ms`,
          }}
        >
          {i % 2 ? "✨" : "⭐"}
        </span>
      ))}
    </span>
  );
}
