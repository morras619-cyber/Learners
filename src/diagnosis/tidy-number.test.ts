import { describe, expect, it } from "vitest";
import { tidyNumber } from "./checkup";

describe("an answer sent again after a lost reply", () => {
  it("reads the same with zeros in front or spaces between digits", () => {
    const same = [
      ["07", "7"],
      ["00", "0"],
      ["10 005", "10005"],
      ["01/02", "1/2"],
      ["2  01/02", "2 1/2"],
      ["07.50", "7.50"],
    ];
    for (const [typed, stored] of same) expect(tidyNumber(typed), typed).toBe(tidyNumber(stored));
  });

  it("never makes two different numbers the same", () => {
    const different = [
      ["1.05", "1.5"],
      ["1,05", "1,5"],
      ["0.7", "7"],
      ["70", "7"],
      ["1 1/2", "11/2"],
      ["1/20", "1/2"],
    ];
    for (const [a, b] of different) expect(tidyNumber(a), a).not.toBe(tidyNumber(b));
  });
});
