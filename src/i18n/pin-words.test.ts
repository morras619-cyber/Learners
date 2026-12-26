import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { messagesFor } from ".";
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

  it("a child reads at most twelve words, and nobody is blamed", () => {
    for (const text of [w.child.lastTry, w.child.closed(w.time(15)), w.child.closed(w.time(60))]) {
      expect(text.split(" ").length, text).toBeLessThanOrEqual(12);
      expect(text).not.toMatch(/lock|gesluit|too many|te veel|wrong|verkeerd/i);
    }
  });
});
