import { describe, expect, it } from "vitest";
import { stillToDo } from "./still-to-do";

describe("a coming test in one line", () => {
  const t = (title: string, readiness: "ready" | "nearly" | "needs_work" | "not_started") => ({
    title,
    readiness,
  });
  it("names the first topic that is not ready, with its own word, and never counts ready ones", () => {
    const topics = [t("Mass", "needs_work"), t("Time", "nearly"), t("Shapes", "ready")];
    expect(stillToDo(topics, "en")).toBe("Mass: Needs more work");
    expect(stillToDo(topics, "af")).toBe("Mass: Het nog werk nodig");
    expect(stillToDo(topics.slice(1), "en")).toBe("Time: Nearly there");
  });
  it("claims nothing where every topic is ready, and says when no topic was chosen", () => {
    expect(stillToDo([t("Shapes", "ready")], "en")).toBeNull();
    expect(stillToDo([], "en")).toBe("No topics ticked for this test yet.");
  });
});
