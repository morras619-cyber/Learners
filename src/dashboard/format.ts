/** Dates and times for parents, always in South African time, in the parent's language. */
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";

const TZ = "Africa/Johannesburg";

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }); // 2026-12-03

export function formatTime(d: Date) {
  return d.toLocaleTimeString("en-ZA", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
}

export function formatDay(d: Date, now: Date, language: Language = "en") {
  const w = parentWords(language);
  if (dayKey(d) === dayKey(now)) return w.today;
  if (dayKey(d) === dayKey(new Date(now.getTime() - 24 * 3600_000))) return w.yesterday;
  const text = d.toLocaleDateString(language === "af" ? "af-ZA" : "en-ZA", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  // "Do 24 Des", without full stops, as on every other parent page.
  return language === "af" ? text.replaceAll(".", "") : text;
}

/** "4 March 2026", for a phone linked or used. */
export const formatDate = (d: Date, language: Language = "en") =>
  d.toLocaleDateString(language === "af" ? "af-ZA" : "en-ZA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export function formatLastActive(d: Date | null, now: Date, language: Language = "en") {
  if (!d) return parentWords(language).home.notYet;
  return `${formatDay(d, now, language)}, ${formatTime(d)}`;
}

export function formatMinutes(minutes: number, language: Language = "en") {
  if (language === "af") return minutes === 1 ? "1 minuut" : `${minutes} minute`;
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}
