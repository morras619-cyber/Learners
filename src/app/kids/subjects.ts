/** A friendly picture per subject code (display only). */
const EMOJI: Record<string, string> = {
  MATH: "🔢",
  NST: "🔬",
  NS: "🔬",
  SSG: "🌍",
  SSH: "📜",
  LS: "🌱",
  ENGHL: "🔤",
  ENGFAL: "🔤",
  AFRHL: "💬",
  AFRFAL: "💬",
  EMS: "💰",
  LO: "🧭",
  TECH: "🛠️",
  CADANCE: "💃",
  CADRAMA: "🎭",
  CAMUSIC: "🎵",
  CAVISUAL: "🎨",
};
export const subjectEmoji = (code: string) => EMOJI[code] ?? "📘";
