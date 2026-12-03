/**
 * Built-in avatars. Children pick a picture so they can find their profile without reading.
 * Emoji are drawn by the phone itself: no image downloads, no uploaded photos.
 */
export const AVATARS = [
  { key: "lion", label: "Lion", emoji: "🦁" },
  { key: "giraffe", label: "Giraffe", emoji: "🦒" },
  { key: "elephant", label: "Elephant", emoji: "🐘" },
  { key: "zebra", label: "Zebra", emoji: "🦓" },
  { key: "rhino", label: "Rhino", emoji: "🦏" },
  { key: "hippo", label: "Hippo", emoji: "🦛" },
  { key: "leopard", label: "Leopard", emoji: "🐆" },
  { key: "penguin", label: "Penguin", emoji: "🐧" },
  { key: "turtle", label: "Turtle", emoji: "🐢" },
  { key: "owl", label: "Owl", emoji: "🦉" },
  { key: "butterfly", label: "Butterfly", emoji: "🦋" },
  { key: "dolphin", label: "Dolphin", emoji: "🐬" },
] as const;

export type AvatarKey = (typeof AVATARS)[number]["key"];

export const AVATAR_KEYS = AVATARS.map((a) => a.key) as [AvatarKey, ...AvatarKey[]];

export function avatarFor(key: string) {
  return AVATARS.find((a) => a.key === key) ?? { key, label: "Avatar", emoji: "🙂" };
}
