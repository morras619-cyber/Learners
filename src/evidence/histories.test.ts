/**
 * The old rule and the new one on made-up histories whose expected conclusions were written by an
 * author who had not seen either (docs/review/difficulty-histories). It pins what each rule gets
 * wrong, so that a change of the rule shows at once what it costs. The lists are findings, not
 * goals: never change a history or an expectation to make them shorter.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { FILE, FILE_2, histories, newRule, oldRule, type History } from "./__fixtures__/histories";

type Rule = (h: History) => string;
/** Against the expectation: a need not seen, and a need said without enough to go on. */
const wrong = (file: string, rule: Rule, confidence: History["confidence"]) => {
  const of = histories(file).filter((h) => h.confidence === confidence);
  const ids = (xs: History[]) => xs.map((h) => h.id).join(" ");
  return {
    missed: ids(of.filter((h) => h.expect === "need" && rule(h) !== "need")),
    falseAlarm: ids(of.filter((h) => h.expect !== "need" && rule(h) === "need")),
  };
};

describe("difficulty: made-up histories", () => {
  it("are the ones that were stored before the rule was run on them", () => {
    const hash = (f: string) =>
      createHash("sha256")
        .update(JSON.stringify(histories(f)))
        .digest("hex")
        .slice(0, 16);
    expect(readFileSync(FILE, "utf8")).not.toBe("");
    expect([hash(FILE), hash(FILE_2)]).toEqual(["cf5cea569391f232", "5808eb7e3da1a072"]);
    expect([histories(FILE).length, histories(FILE_2).length]).toEqual([48, 40]);
  });

  it("set 1 (the rule was corrected on it: H28, H31 and H41 were missed before)", () => {
    expect(wrong(FILE, oldRule, "clear")).toEqual({
      missed: "H22 H26 H29",
      falseAlarm: "H45 H46",
    });
    expect(wrong(FILE, newRule, "clear")).toEqual({ missed: "", falseAlarm: "" });
    expect(wrong(FILE, oldRule, "arguable")).toEqual({
      missed: "H07 H16",
      falseAlarm: "H03 H05",
    });
    expect(wrong(FILE, newRule, "arguable")).toEqual({
      missed: "H07",
      falseAlarm: "H03 H05 H18 H24 H37",
    });
  });

  it("set 2 (unseen when the rule was corrected on set 1)", () => {
    expect(wrong(FILE_2, oldRule, "clear")).toEqual({
      missed: "K01 K20 K23",
      falseAlarm: "K12 K19",
    });
    expect(wrong(FILE_2, newRule, "clear")).toEqual({ missed: "K01 K20", falseAlarm: "" });
    expect(wrong(FILE_2, oldRule, "arguable")).toEqual({ missed: "K07 K38", falseAlarm: "K05" });
    expect(wrong(FILE_2, newRule, "arguable")).toEqual({
      missed: "K07 K38",
      falseAlarm: "K05 K21",
    });
  });
});
