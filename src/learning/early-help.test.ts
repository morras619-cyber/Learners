import { describe, expect, it } from "vitest";
import { earlyHelp, type SittingResult } from "./early-help";

/** A sitting; unless said otherwise every answer was the child's own (no help before it). */
const sit = (
  day: string,
  answered: number,
  right: number,
  taught = false,
  own: { answered: number; right: number } = { answered, right },
): SittingResult => ({
  day,
  answered,
  right,
  taught,
  independentAnswered: own.answered,
  independentRight: own.right,
});
/** A sitting where every answer had help (a hint or example before it): none independent. */
const helped = (day: string, answered: number, right: number) =>
  sit(day, answered, right, false, { answered: 0, right: 0 });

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

  it("withdraws the heads-up once the latest two meaningful sittings went well (founder, 20 December 2026)", () => {
    const five = [
      sit("2027-03-01", 3, 0),
      sit("2027-03-02", 3, 0),
      sit("2027-03-03", 3, 1),
      sit("2027-03-04", 3, 0),
      sit("2027-03-05", 3, 0),
    ];
    expect(earlyHelp(five)).toMatchObject({ parentHeadsUp: true, improved: false });
    // One good sitting is not yet improvement: never decide from one session.
    const one = [...five, sit("2027-03-06", 3, 3)];
    expect(earlyHelp(one)).toMatchObject({ parentHeadsUp: true, improved: false });
    // A sitting too short to mean anything is left out, either way.
    const two = [...one, sit("2027-03-07", 1, 0), sit("2027-03-07", 4, 2)];
    expect(earlyHelp(two)).toMatchObject({ parentHeadsUp: false, improved: true });
    // One harder sitting after the improvement does not bring it back: counting starts again.
    const again = [...two, sit("2027-03-08", 3, 0)];
    expect(earlyHelp(again)).toMatchObject({
      parentHeadsUp: false,
      improved: false,
      sinceImproved: 1,
      unsuccessful: 6,
    });
    // Only five new unsuccessful sittings on two days after the improvement bring it back.
    const four = ["2027-03-09", "2027-03-09", "2027-03-10"].map((d) => sit(d, 3, 0));
    expect(earlyHelp([...again, ...four]).parentHeadsUp).toBe(false);
    expect(earlyHelp([...again, ...four, sit("2027-03-10", 3, 0)]).parentHeadsUp).toBe(true);
  });

  describe("assisted and independent improvement are kept apart (founder, 20 December 2026)", () => {
    const five = [
      sit("2027-03-01", 3, 0),
      sit("2027-03-02", 3, 0),
      sit("2027-03-03", 3, 1),
      sit("2027-03-04", 3, 0),
      sit("2027-03-05", 3, 0),
    ];

    it("assisted improvement: the heads-up becomes a progress note, and nothing is reset", () => {
      const r = earlyHelp([...five, helped("2027-03-06", 3, 3), helped("2027-03-07", 3, 2)]);
      expect(r).toMatchObject({
        improved: false,
        improvedWithHelp: true,
        parentHeadsUp: true,
        parentNote: "progress-with-help",
        // The count of hard sittings is kept: help did not show it alone.
        sinceImproved: 5,
      });
      // A hard sitting after help-only progress: straight back to the heads-up (no reset).
      const back = earlyHelp([
        ...five,
        helped("2027-03-06", 3, 3),
        helped("2027-03-07", 3, 2),
        sit("2027-03-08", 3, 0),
      ]);
      expect(back).toMatchObject({ parentNote: "heads-up", sinceImproved: 6 });
    });

    it("independent improvement: two sittings that went well on the child's own answers withdraw it", () => {
      const r = earlyHelp([...five, sit("2027-03-06", 3, 3), sit("2027-03-07", 4, 3)]);
      expect(r).toMatchObject({
        improved: true,
        improvedWithHelp: false,
        parentHeadsUp: false,
        parentNote: null,
        sinceImproved: 0,
      });
      // One sitting with help and one alone is not yet independent improvement.
      const mixed = earlyHelp([...five, helped("2027-03-06", 3, 3), sit("2027-03-07", 3, 3)]);
      expect(mixed).toMatchObject({ improved: false, parentNote: "progress-with-help" });
    });

    it("insufficient evidence: too few of the child's own answers never counts as alone", () => {
      // Went well, but only one answer in each sitting was the child's own.
      const thin = (d: string) => sit(d, 4, 4, false, { answered: 1, right: 1 });
      const r = earlyHelp([...five, thin("2027-03-06"), thin("2027-03-07")]);
      expect(r).toMatchObject({ improved: false, parentNote: "progress-with-help" });
      // Two own answers, but under half of them right: not alone either.
      const shaky = (d: string) => sit(d, 4, 3, false, { answered: 2, right: 0 });
      expect(earlyHelp([...five, shaky("2027-03-06"), shaky("2027-03-07")]).improved).toBe(false);
      // Sittings taught in the same session are supported by the one rule (after teaching):
      // the server passes them in with no independent answers.
      const taught = (d: string) => sit(d, 3, 3, true, { answered: 0, right: 0 });
      expect(earlyHelp([...five, taught("2027-03-06"), taught("2027-03-07")])).toMatchObject({
        improved: false,
        parentNote: "progress-with-help",
      });
      // One good sitting alone is never enough: never decide from one session.
      expect(earlyHelp([...five, sit("2027-03-06", 3, 3)]).parentNote).toBe("heads-up");
    });

    it("recurrence: after independent improvement the count starts again; help never resets it", () => {
      const better = [...five, sit("2027-03-06", 3, 3), sit("2027-03-07", 3, 3)];
      const hard = (d: string) => sit(d, 3, 0);
      const later = [
        hard("2027-03-10"),
        hard("2027-03-10"),
        helped("2027-03-11", 3, 3),
        hard("2027-03-11"),
        hard("2027-03-12"),
      ];
      // Four new hard sittings (the helped one in between neither counts nor resets): no note.
      expect(earlyHelp([...better, ...later])).toMatchObject({
        sinceImproved: 4,
        parentNote: null,
      });
      // The fifth new one on another day brings the heads-up back.
      expect(earlyHelp([...better, ...later, hard("2027-03-13")])).toMatchObject({
        sinceImproved: 5,
        parentNote: "heads-up",
      });
    });
  });
});
