/**
 * Built-in avatars. Children pick a picture so they can find their profile without reading.
 * The ten buddies are the founder's characters (11 December 2026); pictures in public/characters.
 * Emoji are drawn by the phone itself: no image downloads, no uploaded photos.
 */
export const AVATARS = [
  { key: "lion", label: "Lion", emoji: "🦁" },
  { key: "owl", label: "Owl", emoji: "🦉" },
  { key: "elephant", label: "Elephant", emoji: "🐘" },
  { key: "zebra", label: "Zebra", emoji: "🦓" },
  { key: "fox", label: "Fox", emoji: "🦊" },
  { key: "rabbit", label: "Rabbit", emoji: "🐰" },
  { key: "giraffe", label: "Giraffe", emoji: "🦒" },
  { key: "penguin", label: "Penguin", emoji: "🐧" },
  { key: "panda", label: "Panda", emoji: "🐼" },
  { key: "rhino", label: "Rhino", emoji: "🦏" },
] as const;

export type AvatarKey = (typeof AVATARS)[number]["key"];

export const AVATAR_KEYS = AVATARS.map((a) => a.key) as [AvatarKey, ...AvatarKey[]];

export function avatarFor(key: string) {
  return AVATARS.find((a) => a.key === key) ?? { key, label: "Avatar", emoji: "🙂" };
}
