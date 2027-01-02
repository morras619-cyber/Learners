/**
 * The words of the old "Daily missions" page (LE8.25), as it is with the intelligent homepage on:
 * no new missions, only the last 14 days. With the switch off the page is in English, as before.
 * The Afrikaans is a DRAFT (open question 432).
 */
import type { Language } from "../languages";

const EN = {
  notice: (on: boolean) => `Suggestions are ${on ? "on" : "off"}.`,
  intro:
    "Wraggies no longer makes a daily mission. The home page suggests one thing to do instead. The missions from the last 14 days, if there were any, stay here.",
  last14: "The last 14 days",
  none: "No missions yet.",
  noMission: "No mission (a day off or nothing due)",
  finished: (steps: number) => `Finished: all ${steps} steps`,
  some: (done: number, steps: number) => `${done} of ${steps} steps done`,
  day: (day: string) => formatted("en-ZA", day),
  back: (n: string) => `Back to ${n}'s progress`,
};
const formatted = (locale: string, day: string) =>
  new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));

const AF: typeof EN = {
  notice: (on) => `Voorstelle is ${on ? "aan" : "af"}.`,
  intro:
    "Wraggies maak nie meer 'n daaglikse missie nie. Die tuisblad stel eerder een ding voor om te doen. Die missies van die laaste 14 dae, as daar was, bly hier.",
  last14: "Die laaste 14 dae",
  none: "Nog geen missies nie.",
  noMission: "Geen missie nie ('n af dag, of niks wat gedoen moes word nie)",
  finished: (steps) => `Klaar: al ${steps} stappe`,
  some: (done, steps) => `${done} van ${steps} stappe klaar`,
  day: (day) => formatted("af-ZA", day),
  back: (n) => `Terug na ${n} se vordering`,
};
export const missionsWords = (language: Language) => (language === "af" ? AF : EN);
