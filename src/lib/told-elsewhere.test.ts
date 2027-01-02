/** The pointer to the other page is only there when that page has more to tell. */
import { describe, expect, it } from "vitest";
import { toldElsewhere } from "./told-elsewhere";

const open = { open: true };
const finished = { open: false };

describe("the pointer to the overall page", () => {
  it("is there for a finished journey this page does not show", () => {
    expect(toldElsewhere({ taught: 2, lessons: [], shown: [open], all: [open, finished] })).toBe(
      true,
    );
    expect(toldElsewhere({ taught: 1, lessons: [], shown: [], all: [open] })).toBe(true);
  });

  it("is not there when this page already shows every journey", () => {
    expect(toldElsewhere({ taught: 2, lessons: [], shown: [open], all: [open] })).toBe(false);
  });

  it("is not there when the other page tells of no journey (a guided sitting only)", () => {
    expect(toldElsewhere({ taught: 1, lessons: [], shown: [], all: [] })).toBe(false);
  });

  it("is not there when every sitting with teaching is a lesson listed here", () => {
    expect(toldElsewhere({ taught: 1, lessons: [{}], shown: [], all: [finished] })).toBe(false);
  });
});
