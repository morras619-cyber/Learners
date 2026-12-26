import { describe, expect, it, vi } from "vitest";
import { withBrain } from "./ready";

vi.mock("server-only", () => ({}));

const knows = (evidence: "strong" | "unknown" | "difficult", held = false) =>
  ({ brain: true, evidence, held }) as unknown as Parameters<typeof withBrain>[1];

describe("the readiness word beside what the Brain knows", () => {
  it("one ordinary practice never lowers a topic the child does alone in check-ups", () => {
    expect(withBrain("not_started", knows("strong"))).toBe("nearly");
    expect(withBrain("too_early", knows("strong"))).toBe("nearly");
  });
  it("it never lifts anything else, and never makes a topic ready", () => {
    expect(withBrain("too_early", knows("unknown"))).toBe("too_early");
    expect(withBrain("needs_work", knows("strong"))).toBe("needs_work");
    expect(withBrain("too_early", knows("difficult"))).toBe("needs_work");
    expect(withBrain("ready", knows("unknown"))).toBe("nearly");
    expect(withBrain("ready", knows("strong", true))).toBe("nearly");
  });
  it("without the Brain nothing changes", () => {
    const x = { brain: false, evidence: "strong", held: false } as never;
    expect(withBrain("too_early", x)).toBe("too_early");
  });
});
