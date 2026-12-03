/** A friendly picture per subject code (display only). */
const EMOJI: Record<string, string> = { MATH: "🔢" };
export const subjectEmoji = (code: string) => EMOJI[code] ?? "📘";
