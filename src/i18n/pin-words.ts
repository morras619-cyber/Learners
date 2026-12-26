/**
 * Words about wrong PINs (#127, FD-0101): the child's screen and the parent's. Short, and never
 * anybody's fault: the child reading "closed" may be the one whose brother or sister was playing.
 * The phone app says the same (mobile/pinWords.cjs, checked by pin-words.test.ts).
 */
import { toLanguage } from "./languages";

const EN = {
  /** How long it still is, as the server worked it out (never from the phone's clock). */
  time: (minutes: number) =>
    minutes >= 60 ? "1 hour" : minutes === 1 ? "1 minute" : `${minutes} minutes`,
  child: {
    /** The next wrong PIN closes the profile for a while. */
    lastTry: "Not quite. One more try, then a break.",
    closed: (time: string) => `Closed for now. Ask a grown-up, or try again in ${time}.`,
  },
  parent: {
    closed: (n: string, time: string) =>
      `${n} can't log in for another ${time}, after too many wrong PINs. It may be a forgotten PIN, or a brother or sister playing.`,
    /** The link on the child's page. */
    openLink: "Open it now, or set a new PIN",
    open: "Open it now (same PIN)",
    opened: (n: string) => `Open again. ${n} can log in with the same PIN.`,
    /** "Open it now" has been used too often in one day; the form for a new PIN is right below. */
    tooOften: "You opened it a few times today already. Set a new PIN below, or wait.",
    /** Closed more than once in seven days. */
    often: (n: string, times: number) =>
      `${n}'s profile closed ${times} times in the last 7 days after wrong PINs. If nobody at home did this, set a new PIN and remove phones you do not know.`,
  },
};
export type PinWords = typeof EN;

const AF: PinWords = {
  time: (minutes) => (minutes >= 60 ? "1 uur" : minutes === 1 ? "1 minuut" : `${minutes} minute`),
  child: {
    lastTry: "Nie heeltemal nie. Nog een probeerslag, dan 'n ruskans.",
    closed: (time) => `Nou eers toe. Vra 'n grootmens, of probeer weer oor ${time}.`,
  },
  parent: {
    closed: (n, time) =>
      `${n} kan nog ${time} lank nie aanmeld nie, ná te veel verkeerde PIN's. Dalk is die PIN vergeet, of 'n boetie of sussie het gespeel.`,
    openLink: "Maak dit nou oop, of stel 'n nuwe PIN",
    open: "Maak dit nou oop (selfde PIN)",
    opened: (n) => `Weer oop. ${n} kan met dieselfde PIN aanmeld.`,
    tooOften: "U het dit vandag al 'n paar keer oopgemaak. Stel hieronder 'n nuwe PIN, of wag.",
    often: (n, times) =>
      `${n} se profiel het die laaste 7 dae ${times} keer gesluit ná verkeerde PIN's. As niemand by die huis dit gedoen het nie, stel 'n nuwe PIN en verwyder fone wat u nie ken nie.`,
  },
};

export const pinWords = (language: string): PinWords => (toLanguage(language) === "af" ? AF : EN);
