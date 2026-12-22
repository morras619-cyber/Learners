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
