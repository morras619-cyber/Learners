import { describe, expect, it } from "vitest";
import {
  earlierVerdict,
  misconceptionFindings,
  saDay,
  skillEvidence,
  wordProblemFinding,
  type Category,
  type EvidenceAttempt,
} from "./evidence";

const DAY = 24 * 3600_000;
const start = new Date("2026-11-02T12:00:00Z").getTime();
let tick = 0; // keeps answers in the order they were made, within a day

function a(day: number, correct: boolean, over: Partial<EvidenceAttempt> = {}): EvidenceAttempt {
  return {
    skillCode: "FR6-EQUIV",
    itemId: "item-1",
    category: "procedural",
    correct,
    notSure: false,
    misconception: null,
    couldShow: [],
    multipleChoice: false,
    at: new Date(start + day * DAY + ++tick * 1000),
    ...over,
  };
}
const cats: Category[] = ["conceptual", "procedural", "application", "misconception_check"];
const spread = (n: number, days: number, rightShare: number, nCats = 3) =>
  Array.from({ length: n }, (_, i) =>
    a(i % days, i < Math.round(n * rightShare), { category: cats[i % nCats] }),
  );

describe("skill evidence", () => {
  it("never labels a child from one session, however many answers", () => {
    const e = skillEvidence(spread(12, 1, 0));
    expect(e.state).toBe("not_enough_evidence");
    expect(e.confidence).toBe("low");
  });

  it("needs enough answers, days AND kinds of question", () => {
    expect(skillEvidence(spread(4, 2, 0)).state).toBe("not_enough_evidence");
    expect(skillEvidence(spread(6, 2, 0, 1)).state).toBe("not_enough_evidence");
    const e = skillEvidence(spread(6, 2, 0));
    expect(e.confidence).toBe("some");
    expect(e.state).toBe("needs_help");
  });

  it("labels by the recent share right, and keeps confidence separate", () => {
    expect(skillEvidence(spread(10, 3, 0.9)).state).toBe("strong");
    expect(skillEvidence(spread(10, 3, 0.9)).confidence).toBe("strong");
    expect(skillEvidence(spread(6, 2, 0.9)).confidence).toBe("some");
    expect(skillEvidence(spread(10, 3, 0.6)).state).toBe("still_learning");
    expect(skillEvidence(spread(10, 3, 0.3)).state).toBe("needs_help");
    expect(skillEvidence([]).confidence).toBe("none");
  });

  it("looks at recent answers, so improvement shows", () => {
    const early = Array.from({ length: 12 }, (_, i) => a(i % 3, false, { category: cats[i % 3] }));
    const later = Array.from({ length: 12 }, (_, i) =>
      a(5 + (i % 3), true, { category: cats[i % 3] }),
    );
    expect(skillEvidence([...early, ...later]).state).toBe("strong");
  });

  it("counts 'not sure' as not right, and reports it", () => {
    const e = skillEvidence([a(0, false, { notSure: true }), a(1, true)]);
    expect(e.notSure).toBe(1);
    expect(e.right).toBe(1);
  });

  it("uses South African days", () => {
    expect(saDay(new Date("2026-12-04T21:59:00Z"))).toBe("2026-12-04");
    expect(saDay(new Date("2026-12-04T22:01:00Z"))).toBe("2026-12-05");
  });
});

describe("misconceptions", () => {
  const seen = (day: number, item: string, mc = false) =>
    a(day, false, { misconception: "ADDS_TOPS_AND_BOTTOMS", itemId: item, multipleChoice: mc });

  it("one sighting is only possible", () => {
    expect(misconceptionFindings([seen(0, "x")])[0].status).toBe("possible");
  });

  it("needs 2 kinds of question on 2 days to be likely", () => {
    expect(misconceptionFindings([seen(0, "x"), seen(0, "y")])[0].status).toBe("possible");
    expect(misconceptionFindings([seen(0, "x"), seen(1, "x")])[0].status).toBe("possible");
    expect(misconceptionFindings([seen(0, "x"), seen(1, "y")])[0].status).toBe("likely");
  });

  it("needs a third sighting when every one was a tap-the-answer question", () => {
    expect(misconceptionFindings([seen(0, "x", true), seen(1, "y", true)])[0].status).toBe(
      "possible",
    );
    expect(
      misconceptionFindings([seen(0, "x", true), seen(1, "y", true), seen(2, "x", true)])[0].status,
    ).toBe("likely");
  });

  it("is grown out of after 3 later right answers to questions that could show it", () => {
    const could = { couldShow: ["ADDS_TOPS_AND_BOTTOMS"] };
    const later = [a(3, true, could), a(3, true, could), a(4, true, could)];
    expect(misconceptionFindings([seen(0, "x"), seen(1, "y"), ...later])[0].status).toBe(
      "grown_out_of",
    );
    // Right answers to questions that could NOT show it prove nothing.
    expect(
      misconceptionFindings([seen(0, "x"), seen(1, "y"), a(3, true), a(3, true), a(4, true)])[0]
        .status,
    ).toBe("likely");
  });
});

describe("word problems", () => {
  const app = (day: number, ok: boolean) => a(day, ok, { category: "application" });
  const calc = (day: number, ok: boolean) => a(day, ok, { category: "procedural" });

  it("flags word problems when the same maths is fine as a sum", () => {
    const f = wordProblemFinding([
      app(0, false),
      app(0, false),
      app(1, false),
      app(1, true),
      calc(0, true),
      calc(0, true),
      calc(1, true),
      calc(1, true),
    ]);
    expect(f.flagged).toBe(true);
  });

  it("does not flag when the sums are hard too, or on one day", () => {
    expect(
      wordProblemFinding([
        app(0, false),
        app(0, false),
        app(1, false),
        app(1, false),
        calc(0, false),
        calc(0, false),
        calc(1, true),
        calc(1, false),
      ]).flagged,
    ).toBe(false);
    expect(
      wordProblemFinding([
        ...[0, 0, 0, 0].map((d) => app(d, false)),
        ...[0, 0, 0, 0].map((d) => calc(d, true)),
      ]).flagged,
    ).toBe(false);
  });
});

describe("earlier gaps", () => {
  it("needs 3 answers, then says where the gap seems to start", () => {
    expect(earlierVerdict([a(0, false), a(0, false)])).toBe("unknown");
    expect(earlierVerdict([a(0, false), a(0, false), a(1, true)])).toBe("starts_earlier");
    expect(earlierVerdict([a(0, true), a(0, true), a(1, true)])).toBe("earlier_fine");
    expect(earlierVerdict([a(0, true), a(0, false), a(1, true), a(1, false)])).toBe("unknown");
  });
});
