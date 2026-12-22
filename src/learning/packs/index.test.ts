/**
 * Every pack in the list is complete however the modules happen to load: a circular import
 * (fractions pack <-> its question module) once left the fractions pack without `seenKey` when
 * the decimals pack loaded first.
 */
import { describe, expect, it } from "vitest";
import { PACKS } from "./index";

describe("subject packs", () => {
  it.each(PACKS.map((p) => [p.key, p] as const))(
    "%s has every function the engine calls",
    (_, p) => {
      for (const fn of [
        "covers",
        "checkKinds",
        "blocked",
        "choose",
        "seenKey",
        "answer",
      ] as const) {
        expect(typeof p[fn], fn).toBe("function");
      }
      expect(p.seenKey("a", "b")).toBe("a|b");
    },
  );
});
