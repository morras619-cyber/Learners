/**
 * The friendly error pages: calm words, the lion, a big "Go home" button, a reference code
 * at most, and never the error's message or stack.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import ErrorPage from "@/app/error";
import GlobalError from "@/app/global-error";
import KidsError from "@/app/kids/error";
import { KidsErrorScreen } from "./kids/KidsErrorScreen";
import { errorCode } from "./ErrorScreen";
import { SketchErrorScreen } from "./sketch/SketchErrorScreen";

const secretError = () =>
  Object.assign(new Error("relation app.users failed for parent@example.com\n    at secret.ts:1"), {
    digest: "2868965310",
  });
const noop = () => {};

describe("app pages", () => {
  it("not found: friendly words, the lion and a link home", () => {
    const html = renderToStaticMarkup(createElement(NotFound));
    expect(html).toContain("We can&#x27;t find that page");
    expect(html).toContain('data-testid="mascot"');
    expect(html).toMatch(/href="\/"[^>]*min-h-12|min-h-12[^>]*href="\/"/);
  });

  it("error: shows the reference code, never the message or the stack", () => {
    const html = renderToStaticMarkup(
      createElement(ErrorPage, { error: secretError(), retry: noop }),
    );
    expect(html).toContain("Something went wrong on our side");
    expect(html).toContain("2868965310");
    expect(html).toContain("Try again");
    expect(html).not.toContain("parent@example.com");
    expect(html).not.toContain("secret.ts");
    expect(html).not.toContain("app.users");
  });

  it("global error brings its own page frame and hides details", () => {
    const html = renderToStaticMarkup(
      createElement(GlobalError, { error: secretError(), retry: noop }),
    );
    expect(html.startsWith("<html")).toBe(true);
    expect(html).toContain("<body");
    expect(html).not.toContain("parent@example.com");
  });
});

describe("children's pages", () => {
  it("error: English and Afrikaans, no blame, a big Go home button", () => {
    const html = renderToStaticMarkup(
      createElement(KidsError, { error: secretError(), retry: noop }),
    );
    expect(html).toContain("It&#x27;s not your fault");
    expect(html).toContain("Dit is nie jou skuld nie");
    expect(html).toContain('href="/kids/home"');
    // The kids' primary button is at least 64px tall (min-h-16); touch targets must be >= 48px.
    expect(html).toMatch(/href="\/kids\/home"[^>]*min-h-16|min-h-16[^>]*href="\/kids\/home"/);
    expect(html).toContain('data-testid="mascot"');
    expect(html).not.toContain("parent@example.com");
  });

  it("not found in the child's own language when it is known", () => {
    const af = renderToStaticMarkup(
      createElement(KidsErrorScreen, { kind: "not-found", lang: "af" }),
    );
    expect(af).toContain("Ons kan nie daardie bladsy kry nie");
    expect(af).toContain("Gaan huis toe");
    expect(af).not.toContain("We can&#x27;t find");
    const en = renderToStaticMarkup(
      createElement(KidsErrorScreen, { kind: "not-found", lang: "en" }),
    );
    expect(en).toContain("Go home");
    expect(en).not.toContain("Gaan huis toe");
  });

  it("Soft Mint: the child's own buddy, and nobody's when we do not know the child", () => {
    const known = renderToStaticMarkup(
      createElement(SketchErrorScreen, { kind: "not-found", lang: "af", avatar: "rhino" }),
    );
    expect(known).toContain("/mascots/rhino-welcoming.webp");
    expect(known).toContain("Ons kan nie daardie bladsy kry nie");
    const unknown = renderToStaticMarkup(
      createElement(SketchErrorScreen, {
        kind: "error",
        lang: "both",
        code: "123",
        onRetry: noop,
      }),
    );
    expect(unknown).not.toContain("/mascots/");
    expect(known + unknown).not.toContain("lion");
    // Afrikaans under English is as strong as English here; the old screen keeps its softer line.
    expect(unknown).toContain('lang="af-ZA"');
    expect(unknown).not.toContain("opacity");
    const old = renderToStaticMarkup(
      createElement(KidsErrorScreen, { kind: "error", lang: "both" }),
    );
    expect(old.match(/<span lang="af-ZA" class="opacity-70">/g)).toHaveLength(2);
    for (const words of ["Go home / Gaan huis toe", "Try again / Probeer weer", "123"])
      expect(unknown).toContain(words);
    expect(unknown).toContain('href="/kids/home"');
    expect(unknown.match(/<h1/g)).toHaveLength(1);
  });

  it("the lion of an unseen error page is not fetched", () => {
    for (const html of [
      renderToStaticMarkup(createElement(NotFound)),
      renderToStaticMarkup(createElement(KidsErrorScreen, { kind: "not-found", lang: "en" })),
    ])
      expect(html).toMatch(/<img[^>]*loading="lazy"/);
  });

  it("has exactly one heading", () => {
    const html = renderToStaticMarkup(
      createElement(KidsErrorScreen, { kind: "error", lang: "both" }),
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});

describe("reference code", () => {
  it("only shows a plain code", () => {
    expect(errorCode({ digest: "abc123" })).toBe("abc123");
    expect(errorCode({ digest: "<script>" })).toBeUndefined();
    expect(errorCode(new Error("x"))).toBeUndefined();
    expect(errorCode("oops")).toBeUndefined();
  });
});
