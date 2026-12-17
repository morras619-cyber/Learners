import { describe, expect, it } from "vitest";
import { preflightAddress } from "./preflight-address";

describe("the preflight address", () => {
  const host = "ep-example-123.c-1.us-east-1.aws.neon.tech";

  it("builds the address from the bare password and host, so nothing is edited by hand", () => {
    const url = new URL(
      preflightAddress({ PREFLIGHT_PASSWORD: " abc-DEF-123 \n", PREFLIGHT_EXPECT_HOST: host })!,
    );
    expect(url.username).toBe("learners_preflight");
    expect(decodeURIComponent(url.password)).toBe("abc-DEF-123");
    expect(url.hostname).toBe(host);
    expect(url.pathname).toBe("/neondb");
  });

  it("keeps unusual password characters intact", () => {
    const url = new URL(
      preflightAddress({ PREFLIGHT_PASSWORD: "a@b:c/d?e#f%", PREFLIGHT_EXPECT_HOST: host })!,
    );
    expect(decodeURIComponent(url.password)).toBe("a@b:c/d?e#f%");
    expect(url.hostname).toBe(host);
  });

  it("falls back to a whole address, and never to the app's own DATABASE_URL", () => {
    expect(preflightAddress({ PREFLIGHT_DATABASE_URL: " postgresql://x:y@h/d " })).toBe(
      "postgresql://x:y@h/d",
    );
    expect(preflightAddress({ DATABASE_URL: "postgresql://owner@h/d" })).toBeUndefined();
    expect(preflightAddress({ PREFLIGHT_PASSWORD: "pw" })).toBeUndefined();
  });
});
