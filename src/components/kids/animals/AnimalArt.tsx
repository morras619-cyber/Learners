/**
 * Stage 37: the child's animal in a mood. Shows finished artwork if a picture file for this
 * animal and mood is listed in src/lib/character-art.json (files in public/characters);
 * otherwise our own code drawing. Decorative: the screen names the animal in words.
 */
import { CHARACTER_ART } from "@/lib/character-art";
import { AnimalSvg, type Mood } from "./kit";
import { LOOKS } from "./looks";

/** The picture file to use for an animal and mood, if the real artwork has one. */
export function artFileFor(animal: string, mood: Mood): string | null {
  // A cheering picture can stand in with the happy one until it is drawn.
  const wanted =
    mood === "cheering" ? [`${animal}-cheering`, `${animal}-happy`] : [`${animal}-${mood}`];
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
  const file = artFileFor(animal, mood);
  if (file) {
    return (
      // A small local picture file with a fixed size: next/image would add nothing here.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={file} alt="" width={px} height={px} aria-hidden draggable={false} />
    );
  }
  const look = LOOKS[animal as keyof typeof LOOKS] ?? LOOKS.lion;
  return <AnimalSvg look={look} mood={mood} style={{ width: px, height: px }} />;
}
