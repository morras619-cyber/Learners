import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { messagesFor } from ".";
import { calmWords } from "@/app/account/children/[childId]/progress/calm-words";
import { parentWords } from "./parent";
import { pinWords } from "./pin-words";

const { PIN, pinMessage } = createRequire(import.meta.url)("../../mobile/pinWords.cjs") as {
  PIN: {
    wrong: string;
    lastTry: string;
    closed: (minutes: number) => string;
    deviceBusy: string;
  }[];
  pinMessage: (error: string, lang: number) => string | null;
};

describe.each([
  [0, "en"],
  [1, "af"],
])("words about wrong PINs, language %i (%s)", (i, language) => {
  const w = pinWords(language);
  const kids = messagesFor(language).kids;

  it("the phone says what the website says", () => {
    expect(PIN[i].wrong).toBe(kids.pinWrong);
    expect(PIN[i].deviceBusy).toBe(kids.pinDeviceBusy);
    expect(PIN[i].lastTry).toBe(w.child.lastTry);
    for (const m of [1, 2, 15, 59, 60]) expect(PIN[i].closed(m)).toBe(w.child.closed(w.time(m)));
  });

  it("the phone picks the words from what the server said", () => {
    expect(pinMessage("wrong_pin:4", i)).toBe(kids.pinWrong);
    expect(pinMessage("wrong_pin", i)).toBe(kids.pinWrong);
    expect(pinMessage("wrong_pin:1", i)).toBe(w.child.lastTry);
    expect(pinMessage("locked:60", i)).toBe(w.child.closed(w.time(60)));
    expect(pinMessage("device_busy", i)).toBe(kids.pinDeviceBusy);
    expect(pinMessage("bad_code", i)).toBeNull();
  });

  it("the parent's pages and phone say it can be opened now, not that a new PIN is needed", () => {
    const own = [
      calmWords(language as "en" | "af").lockedHere("Neo"),
      parentWords(language as "en" | "af").home.locked,
      createRequire(import.meta.url)("../../mobile/parentWords.cjs").WORDS[i].own.locked,
    ];
    for (const text of own) {
      expect(text).toMatch(
        i
          ? /^Die verkeerde PIN is te veel keer ingetik, dus is dit 'n ruk lank gesluit\. U kan dit nou .*oopmaak/
          : /^Closed for a while after too many wrong PINs\. .*[Oo]pen it now/,
      );
      expect(text).not.toMatch(/new PIN|nuwe PIN/);
    }
  });

  it("a child reads at most twelve words, and nobody is blamed", () => {
    for (const text of [w.child.lastTry, w.child.closed(w.time(15)), w.child.closed(w.time(60))]) {
      expect(text.split(" ").length, text).toBeLessThanOrEqual(12);
      expect(text).not.toMatch(/lock|gesluit|too many|te veel|wrong|verkeerd/i);
    }
  });
});
