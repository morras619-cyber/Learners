import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { describeError, logLine, logServerError, redact, requestIdFrom } from "./server-log";

describe("server error log", () => {
  it("removes emails, web and database addresses and long numbers from messages", () => {
    const text = redact(
      "Unique constraint failed for parent.one@example.com at postgresql://u:pw@db:5432/x, id 0821234567",
    );
    expect(text).not.toContain("example.com");
    expect(text).not.toContain("postgresql://");
    expect(text).not.toContain("pw@");
    expect(text).not.toContain("0821234567");
    expect(text).toContain("[email]");
    expect(redact("x".repeat(1000))).toHaveLength(300);
  });

  it("writes one JSON line with request id, route template and reference code, never the stack", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = Object.assign(new Error("boom for kid@example.com"), { digest: "2868965310" });
    logServerError(err, { event: "request_error", requestId: "abc-123", route: "/kids/[childId]" });
    expect(spy).toHaveBeenCalledTimes(1);
    const line = String(spy.mock.calls[0][0]);
    expect(line).not.toContain("\n");
    const parsed = JSON.parse(line);
    expect(parsed).toMatchObject({
      level: "error",
      event: "request_error",
      requestId: "abc-123",
      route: "/kids/[childId]",
      digest: "2868965310",
      errorName: "Error",
      message: "boom for [email]",
    });
    expect(line).not.toContain("at ");
    expect(line).not.toContain("kid@example.com");
    spy.mockRestore();
  });

  it("describes values that are not errors", () => {
    expect(describeError("oops")).toEqual({
      errorName: "string",
      message: "oops",
      digest: undefined,
    });
  });

  it("uses the host's request id when it looks safe, otherwise makes one", () => {
    expect(requestIdFrom(new Headers({ "x-request-id": "req-42" }))).toBe("req-42");
    expect(requestIdFrom({ "x-vercel-id": "cpt1::abc" })).toBe("cpt1::abc");
    const made = requestIdFrom(new Headers({ "x-request-id": "<script>" }));
    expect(made).toMatch(/^[0-9a-f-]{36}$/);
    expect(requestIdFrom(undefined)).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("leaves out empty fields", () => {
    const line = JSON.parse(logLine("info", { event: "x", route: undefined }, new Date(0)));
    expect(line).toEqual({ level: "info", time: "1970-01-01T00:00:00.000Z", event: "x" });
  });
});

describe("pages that hold a family's work never log a raw error", () => {
  // A raw error can carry a name, an answer or a database address: logServerError redacts it.
  it.each([
    "src/lib/mobile-parent.ts",
    "src/lib/mobile-parent-api.ts",
    "src/app/account/page.tsx",
    "src/app/account/children/[childId]/progress/page.tsx",
    "src/app/account/children/[childId]/progress/details/page.tsx",
    "src/app/account/children/[childId]/progress/progress-data.ts",
    "src/learning/planner/home.ts",
  ])("%s", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(/console\s*\.\s*\w+\s*\(/);
  });
});
