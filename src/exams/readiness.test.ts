import { describe, expect, it } from "vitest";
import {
  dayName,
  planSentence,
  readiness,
  readyByTest,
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
    // Difficulty in several rounds (#117, WP01), and an old flag it does not confirm.
    expect(readiness(ev({ sessions: 1, difficulty: "established" }))).toBe("needs_work");
    expect(readiness(ev({ needsPractice: true, difficulty: "not_established" }))).not.toBe(
      "needs_work",
    );
    // The existing order stays: a good enough practice test of the child's own comes first.
    expect(readiness(ev({ difficulty: "established", test: { got: 4, of: 4 } }))).toBe("ready");
    // A stored difficulty the records cannot settle: said to be too early, whatever the level.
    expect(readiness(ev({ levels: ["strong"], sessions: 5, difficulty: "cannot_tell" }))).toBe(
      "too_early",
    );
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

  it("a dress rehearsal tomorrow is 'tomorrow', not 'on tomorrow'", () => {
    const s = planSentence({
      today,
      testDay: "2027-03-12",
      topics: [topic("Fractions", "needs_work")],
      sessions: new Map([["Fractions", 2]]),
      rehearsal: "2027-03-09",
    });
    expect(s).toContain("the dress rehearsal is tomorrow.");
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

  it("says the same in Afrikaans, case for case (LE8.25)", () => {
    const say = (over: Partial<Parameters<typeof planSentence>[0]>) =>
      planSentence({
        today,
        testDay: "2027-03-12",
        topics: [topic("Breuke", "needs_work"), topic("Tyd", "ready")],
        sessions: new Map([["Breuke", 2]]),
        rehearsal: null,
        language: "af",
        ...over,
      });
    expect(say({ rehearsal: "2027-03-10" })).toBe(
      "Breuke het nog werk nodig: nog 2 kort sessies is voor Vrydag beplan, en die laaste oefentoets is op Woensdag.",
    );
    expect(say({ sessions: new Map(), testDay: "2027-03-09" })).toBe(
      "Breuke het nog werk nodig: daar is geen studiedae voor môre daarvoor oor nie.",
    );
    expect(say({ rehearsal: today })).toMatch(/en die laaste oefentoets is vandag\.$/);
    expect(say({ rehearsal: "2027-03-09" })).toMatch(/en die laaste oefentoets is môre\.$/);
    expect(say({ topics: [topic("a", "not_started")] })).toBe(
      "Een onderwerp is nog nie geoefen nie, en daar is geen studiedae daarvoor oor nie.",
    );
    expect(say({ topics: [topic("a", "ready")] })).toBe(
      "Elke onderwerp lyk gereed; 'n bietjie herhaling hou dit so.",
    );
    expect(say({ topics: [topic("a", "nearly")] })).toBe(
      "Voor Vrydag word elke onderwerp nog geoefen.",
    );
    expect(say({ topics: [{ ...topic("a", "nearly"), resting: true }] })).toBe(
      "a rus vir eers, dus is daar niks daarvoor beplan nie.",
    );
    expect(say({ testDay: today })).toMatch(/^Die toets is vandag/);
  });
});

it("a dress rehearsal makes a topic ready by itself only with enough marks on it (FD-0124)", () => {
  expect(readyByTest({ got: 3, of: 3 })).toBe(true);
  expect(readyByTest({ got: 2, of: 2 })).toBe(false);
  expect(readyByTest({ got: 2, of: 4 })).toBe(false);
  expect(readyByTest(null)).toBe(false);
});
