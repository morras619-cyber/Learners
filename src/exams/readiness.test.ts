import { describe, expect, it } from "vitest";
import {
  dayName,
  planSentence,
  readiness,
  RULES,
  shortOfDays,
  type ReadyTopic,
  type TopicEvidence,
} from "./readiness";

const ev = (over: Partial<TopicEvidence> = {}): TopicEvidence => ({
  sessions: 3,
  levels: ["building_confidence"],
  needsPractice: false,
  test: null,
  ...over,
});
const topic = (id: string, r: ReadyTopic["readiness"]): ReadyTopic => ({
  id,
  title: id,
  readiness: r,
  practise: true,
});

describe("readiness of a topic", () => {
  it("never describes a topic from one session", () => {
    expect(readiness(ev({ sessions: 0, levels: [] }))).toBe("not_started");
    // even with the weak-topic flag, one session is "too early to tell"
    expect(readiness(ev({ sessions: 1, needsPractice: true }))).toBe("too_early");
    expect(RULES.minSessions).toBeGreaterThanOrEqual(2);
  });

  it("needs more work only from the cautious mastery flag", () => {
    expect(readiness(ev({ needsPractice: true }))).toBe("needs_work");
    expect(readiness(ev({ levels: ["getting_started"] }))).toBe("nearly");
  });

  it("ready when going well, or from a good dress rehearsal with enough marks", () => {
    expect(readiness(ev({ levels: ["strong", "building_confidence"] }))).toBe("ready");
    expect(readiness(ev({ sessions: 0, levels: [], test: { got: 3, of: 4 } }))).toBe("ready");
    // too few marks on the topic, or too few right: the test says nothing
    expect(readiness(ev({ sessions: 0, levels: [], test: { got: 2, of: 2 } }))).toBe("not_started");
    expect(readiness(ev({ needsPractice: true, test: { got: 1, of: 4 } }))).toBe("needs_work");
  });
});

describe("the parent's sentence", () => {
  const today = "2027-03-08"; // a Monday

  it("names the day of the week, tomorrow, today, or the date when far", () => {
    expect(dayName("2027-03-12", today)).toBe("Friday");
    expect(dayName("2027-03-09", today)).toBe("tomorrow");
    expect(dayName(today, today)).toBe("today");
    expect(dayName("2027-03-19", today)).toBe("Friday 19 March");
  });

  it("says what is planned for the topics that need work, and the dress rehearsal", () => {
    const s = planSentence({
      today,
      testDay: "2027-03-12",
      topics: [topic("Fractions", "needs_work"), topic("Time", "ready")],
      sessions: new Map([["Fractions", 2]]),
      rehearsal: "2027-03-10",
    });
    expect(s).toBe(
      "Fractions needs more work: 2 more short sessions are planned before Friday, and the dress rehearsal is on Wednesday.",
    );
  });

  it("says kindly when no days are left", () => {
    const topics = [topic("Fractions", "needs_work")];
    const sessions = new Map<string, number>();
    expect(planSentence({ today, testDay: "2027-03-09", topics, sessions, rehearsal: null })).toBe(
      "Fractions needs more work: there are no study days left for it before tomorrow.",
    );
    expect(shortOfDays(topics, sessions)).toBe(true);
    expect(shortOfDays([topic("Time", "ready")], sessions)).toBe(false);
  });

  it("is calm when everything is ready, and on the test day", () => {
    const topics = [topic("a", "ready"), topic("b", "ready")];
    expect(
      planSentence({ today, testDay: "2027-03-12", topics, sessions: new Map(), rehearsal: null }),
    ).toBe("Every topic looks ready; short refreshers keep it that way.");
    expect(
      planSentence({ today, testDay: today, topics, sessions: new Map(), rehearsal: null }),
    ).toMatch(/^The test is today/);
  });
});
