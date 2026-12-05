/**
 * The child's animal, wearing their dress-up choices. It bobs gently, jumps for joy on a
 * right answer and tilts its head thoughtfully after a mistake. Phones set to "reduce motion"
 * see it standing still.
 */
import { avatarFor } from "@/lib/avatars";
import { backgroundFor, hatFor } from "@/lib/outfits";

export type BuddyMood = "idle" | "happy" | "thinking";

const SIZES = {
  xs: { box: "h-12 w-12", animal: "text-3xl", hat: "text-xl -top-3" },
  sm: { box: "h-20 w-20", animal: "text-5xl", hat: "text-3xl -top-4" },
  md: { box: "h-24 w-24", animal: "text-6xl", hat: "text-4xl -top-5" },
  lg: { box: "h-36 w-36", animal: "text-8xl", hat: "text-6xl -top-8" },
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
    >
      {/* `key` restarts the animation each time the mood changes */}
      <span key={mood} className={`relative leading-none buddy-${mood}`}>
        <span className={s.animal}>{avatarFor(avatarKey).emoji}</span>
        {h && <span className={`absolute left-1/2 -translate-x-1/2 ${s.hat}`}>{h.emoji}</span>}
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
