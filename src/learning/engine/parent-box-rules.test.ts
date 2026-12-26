/** The shared "Nothing for you to do now." rule (D5/OQ327), case by case. */
import { describe, expect, it } from "vitest";
import { showsNothingToDo } from "./parent-box-rules";

type Box = Parameters<typeof showsNothingToDo>[0];
const update = {} as NonNullable<Box["update"]>;

describe("showsNothingToDo", () => {
  it("other engines: shown only when nothing is asked of the parent, as before", () => {
    expect(showsNothingToDo({ view: { parentAsked: null } })).toBe(true);
    expect(showsNothingToDo({ view: { parentAsked: "Please ask." } })).toBe(false);
  });
  it("a journey closed at a request, on any engine, never shows it beside that note", () => {
    expect(showsNothingToDo({ closedAtRequest: true, view: { parentAsked: null } })).toBe(false);
  });
  it("a v4.3-b51 journey never shows it, with or without an update", () => {
    expect(showsNothingToDo({ b51: true, view: { parentAsked: null } })).toBe(false);
    expect(showsNothingToDo({ b51: true, update, view: { parentAsked: null } })).toBe(false);
  });
});
