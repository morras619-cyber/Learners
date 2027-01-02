import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { prepareGame } from "./pizza-game";

describe("the Pizza Shop on the preview website", () => {
  it("prepares the checked game on a preview", () => {
    const ran: string[] = [];
    expect(prepareGame("preview", (c) => void ran.push(c))).toBe("ready");
    expect(ran).toEqual(["python3 scripts/prepare-pizza-preview.py"]);
  });

  it.each(["production", "development", undefined])("never runs for %s", (env) => {
    const run = vi.fn();
    expect(prepareGame(env, run)).toBe("not-preview");
    expect(run).not.toHaveBeenCalled();
  });

  it("a failure never stops the build", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const run = () => {
      throw new Error("no python");
    };
    expect(prepareGame("preview", run)).toBe("failed");
  });

  it("the build does this before every website build", () => {
    const build = readFileSync("scripts/vercel-build.ts", "utf8");
    expect(build.match(/run\("next build"\)/g)).toHaveLength(1);
    expect(build).toMatch(/prepareGame\(process\.env\.VERCEL_ENV, run\);\s*run\("next build"\)/);
  });
});
