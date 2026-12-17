/** Dates and times for parents, always in South African time. */
const TZ = "Africa/Johannesburg";

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }); // 2026-12-03

export function formatTime(d: Date) {
  return d.toLocaleTimeString("en-ZA", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
}

export function formatDay(d: Date, now: Date) {
  if (dayKey(d) === dayKey(now)) return "Today";
  if (dayKey(d) === dayKey(new Date(now.getTime() - 24 * 3600_000))) return "Yesterday";
  return d.toLocaleDateString("en-ZA", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatLastActive(d: Date | null, now: Date) {
  if (!d) return "Has not practised yet";
  return `${formatDay(d, now)}, ${formatTime(d)}`;
}

export function formatMinutes(minutes: number) {
  if (minutes === 0) return "0 minutes";
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}
