/**
 * The specialist agents in .claude/agents (founder, 9 December 2026) stay consistent:
 * 16 agents, each with a name matching its file, a description, an allowed-tools list, and a
 * pointer to the shared educational standards. Reviewer agents are never given editing tools.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), ".claude", "agents");
const WRITERS = [
  "learning-designer",
  "question-generator",
  "qa-engineer",
  "visual-learning-designer",
];

const agents = readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const text = readFileSync(join(DIR, f), "utf8");
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
    const field = (k: string) => new RegExp(`^${k}: (.+)$`, "m").exec(front)?.[1]?.trim();
    return {
      file: f.replace(/\.md$/, ""),
      text,
      name: field("name"),
      description: field("description"),
      tools: field("tools"),
    };
  });

describe("specialist agents", () => {
  it("there are 16", () => expect(agents).toHaveLength(16));

  for (const a of agents) {
    describe(a.file, () => {
      it("has a name matching its file, a description and a tools list", () => {
        expect(a.name).toBe(a.file);
        expect(a.description?.length ?? 0).toBeGreaterThan(40);
        expect(a.tools).toBeTruthy();
      });

      it("reads the shared standards and never approves content", () => {
        expect(a.text).toContain("docs/standards/educational-standards.md");
        expect(a.text).toMatch(/Never change content statuses/);
      });

      it("only writer agents may edit files; no agent can start other agents", () => {
        const tools = (a.tools ?? "").split(",").map((t) => t.trim());
        expect(tools).not.toContain("Agent");
        if (WRITERS.includes(a.file)) expect(tools).toContain("Edit");
        else {
          expect(tools).not.toContain("Edit");
          expect(tools).not.toContain("Write");
          expect(a.text).toContain("You are a REVIEWER");
        }
      });
    });
  }
});
