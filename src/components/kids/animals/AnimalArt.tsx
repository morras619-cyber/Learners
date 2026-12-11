/**
 * Stage 37: the child's animal in a mood. Shows the finished picture listed in
 * src/lib/character-art.json (files in public/characters): the mood's own picture if there is
 * one, else the animal's standing (idle) picture, which the Buddy wrapper then moves for the mood.
 * An unknown animal shows the lion. The code drawing is only a stand-in if no picture is listed.
 * Decorative: the screen names the animal in words.
 */
import { CHARACTER_ART } from "@/lib/character-art";
import { AnimalSvg, type Mood } from "./kit";
import { LOOKS } from "./looks";

/** The picture file to use for an animal and mood, if the real artwork has one. */
export function artFileFor(animal: string, mood: Mood): string | null {
  // A cheering picture can stand in with the happy one; any mood falls back to idle.
  const wanted = [
    `${animal}-${mood}`,
    ...(mood === "cheering" ? [`${animal}-happy`] : []),
    `${animal}-idle`,
  ];
  for (const name of wanted) {
    const file = CHARACTER_ART.find((f) => f.replace(/\.(webp|png)$/, "") === name);
    if (file) return `/characters/${file}`;
  }
  return null;
}

export function AnimalArt({
  animal,
  mood = "idle",
  px,
}: {
  animal: string;
  mood?: Mood;
  /** Width and height in CSS pixels. */
  px: number;
}) {
  const file = artFileFor(animal, mood) ?? artFileFor("lion", mood);
  if (file) {
    return (
      // A small local picture file with a fixed size: next/image would add nothing here.
      // The pictures are taller than wide: fit them inside the square without stretching.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={file}
        alt=""
        width={px}
        height={px}
        aria-hidden
        draggable={false}
        data-art={animal}
        style={{ width: px, height: px, objectFit: "contain" }}
      />
    );
  }
  const look = LOOKS[animal as keyof typeof LOOKS] ?? LOOKS.lion;
  return <AnimalSvg look={look} mood={mood} style={{ width: px, height: px }} />;
}
