import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/**
 * The parent's page promises that homework answers go to no outside AI service (founder,
 * 31 December 2026). This keeps the promise true: if the app ever sends anything out from the
 * homework code, or gets an AI package, this fails and the sentence must be looked at again.
 */
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)],
  );

it("the homework code sends nothing to another service", () => {
  const code = [
    ...files("src/homework"),
    ...files("src/app/kids/homework"),
    ...files("src/app/api/mobile/v1/homework"),
    "src/lib/mobile-homework.ts",
  ].filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
  expect(code.length).toBeGreaterThan(10);
  for (const f of code)
    expect(readFileSync(f, "utf8"), f).not.toMatch(
      /\bfetch\(|https?:\/\/|XMLHttpRequest|WebSocket|sendBeacon|node:https?\b/,
    );
});

it("the app has no package that talks to an AI service", () => {
  const { dependencies } = JSON.parse(readFileSync("package.json", "utf8"));
  expect(
    Object.keys(dependencies).filter((d) =>
      /openai|anthropic|generative|langchain|mistral|cohere|ollama|^ai$|@ai-sdk/i.test(d),
    ),
  ).toEqual([]);
});
