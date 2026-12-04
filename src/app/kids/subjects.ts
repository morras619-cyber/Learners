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
};
export const subjectEmoji = (code: string) => EMOJI[code] ?? "📘";
