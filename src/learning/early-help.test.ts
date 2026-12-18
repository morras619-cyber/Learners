import { describe, expect, it } from "vitest";
import { earlyHelp, type SittingResult } from "./early-help";

const sit = (day: string, answered: number, right: number, taught = false): SittingResult => ({
  day,
  answered,
  right,
  taught,
});

describe("early help (proposal under evaluation, 19 December 2026)", () => {
  it("changes the explanation after three unsuccessful sittings since the last teaching", () => {
    const taught = sit("2027-03-01", 2, 0, true);
    expect(earlyHelp([taught, sit("2027-03-02", 3, 0), sit("2027-03-03", 3, 1)])).toMatchObject({
      sinceTaught: 3,
      changeExplanation: true,
    });
    const two = [sit("2027-03-01", 2, 0), sit("2027-03-02", 3, 0), sit("2027-03-03", 3, 0, true)];
    // The last sitting taught something new: counting starts again there.
    expect(earlyHelp([...two, sit("2027-03-04", 3, 0)])).toMatchObject({
      sinceTaught: 2,
      changeExplanation: false,
    });
  });

  it("counts only meaningful sittings, and half right is not unsuccessful", () => {
    const r = earlyHelp([
      sit("2027-03-01", 1, 0),
      sit("2027-03-02", 2, 1),
      sit("2027-03-03", 4, 2),
    ]);
    expect(r).toMatchObject({ unsuccessful: 0, changeExplanation: false });
  });

  it("a parent heads-up needs five unsuccessful sittings on at least two days, never one day", () => {
    const sameDay = Array.from({ length: 6 }, () => sit("2027-03-01", 3, 0));
    expect(earlyHelp(sameDay).parentHeadsUp).toBe(false);
    const twoDays = [...sameDay.slice(0, 4), sit("2027-03-02", 3, 0)];
    expect(earlyHelp(twoDays).parentHeadsUp).toBe(true);
    expect(earlyHelp(twoDays.slice(0, 4)).parentHeadsUp).toBe(false);
  });
});
