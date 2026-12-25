import { describe, expect, it } from "vitest";
import { dropHintNote, hintOnOpening, keepHintNote } from "./hint-note";

const KEY = "wraggies.hint.v1.a";
/** A tab's storage; `full`: nothing can be written any more. */
function tab() {
  const values = new Map<string, string>();
  const s = {
    values,
    full: false,
    getItem: (k: string) => values.get(k) ?? null,
    setItem(k: string, v: string) {
      if (s.full) throw Error("QuotaExceededError");
      values.set(k, v);
    },
    removeItem: (k: string) => void values.delete(k),
  };
  return s;
}

describe("the website's note of an opened hint: no note means unknown, never 'no hint'", () => {
  it("an ordinary first view is not marked as helped, also after a refresh", () => {
    const s = tab();
    expect(hintOnOpening(s, "a", 0, true)).toBe(false);
    expect(hintOnOpening(s, "a", 0, false)).toBe(false);
  });

  it("a refresh after opening the hint still says so, even within the first seconds", () => {
    const s = tab();
    hintOnOpening(s, "a", 0, true);
    keepHintNote(s, "a", 0, true);
    expect(hintOnOpening(s, "a", 0, true)).toBe(true);
    expect(hintOnOpening(s, "a", 0, false)).toBe(true);
  });

  it("a round carried on with no note is unknown; the next question is followed again", () => {
    const s = tab();
    expect(hintOnOpening(s, "a", 3, false)).toBe(true);
    expect(s.values.size).toBe(0);
    keepHintNote(s, "a", 4, false); // question 3 was answered here
    expect(hintOnOpening(s, "a", 4, false)).toBe(false);
  });

  it("another round opened in between does not wipe it (the browser's back button)", () => {
    const s = tab();
    hintOnOpening(s, "a", 0, true);
    keepHintNote(s, "a", 0, true);
    hintOnOpening(s, "b", 0, true);
    keepHintNote(s, "b", 1, false);
    // The browser brings the first page back as it was: "just started" is still true there.
    expect(hintOnOpening(s, "a", 0, true)).toBe(true);
    // An earlier question's page never replaces the note of the question the round has reached.
    keepHintNote(s, "a", 1, true);
    expect(hintOnOpening(s, "a", 0, true)).toBe(true);
    expect(hintOnOpening(s, "a", 1, false)).toBe(true);
  });

  it("a finished round leaves nothing behind", () => {
    const s = tab();
    hintOnOpening(s, "a", 0, true);
    dropHintNote(s, "a");
    dropHintNote(null, "a");
    expect(s.values.size).toBe(0);
  });

  it("a note of another round or question, or an unreadable one, is no note", () => {
    const s = tab();
    keepHintNote(s, "a", 1, false);
    expect(hintOnOpening(s, "b", 1, false)).toBe(true);
    expect(hintOnOpening(s, "a", 2, false)).toBe(true);
    for (const bad of ["{bad", "7", "[1]", '[1,"no"]']) {
      s.values.set(KEY, bad);
      expect(hintOnOpening(s, "a", 1, false)).toBe(true);
    }
  });

  it("storage that cannot be used is unknown, and an old 'no hint' never stays behind", () => {
    expect(hintOnOpening(null, "a", 0, true)).toBe(true);
    const s = tab();
    hintOnOpening(s, "a", 0, true);
    s.full = true;
    expect(keepHintNote(s, "a", 0, true)).toBe(false);
    expect(hintOnOpening(s, "a", 0, false)).toBe(true);
  });
});
