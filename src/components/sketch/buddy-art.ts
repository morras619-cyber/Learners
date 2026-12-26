/**
 * The hand-drawn buddies (public/sketch/<animal>-idle.webp, 384px tall, at most 30 KB, see-through;
 * originals by Astra in docs/design/mascot/sketchbook). The width keeps each one's shape.
 */
export const SKETCH_WIDTH: Record<string, number> = {
  elephant: 263,
  fox: 235,
  giraffe: 180,
  lion: 245,
  owl: 255,
  panda: 239,
  penguin: 248,
  rabbit: 202,
  rhino: 242,
  zebra: 207,
};

/** One buddy's picture; an unknown key gets the lion. */
export function buddyArt(avatarKey: string) {
  const key = Object.hasOwn(SKETCH_WIDTH, avatarKey) ? avatarKey : "lion";
  return { src: `/sketch/${key}-idle.webp`, width: SKETCH_WIDTH[key], height: 384 };
}
