import { describe, expect, it } from "vitest";
import { DEMO_CHILDREN } from "@/db/seed";
import { AVATAR_KEYS, AVATARS, avatarFor } from "./avatars";

describe("avatars", () => {
  it("has unique keys and pictures", () => {
    expect(new Set(AVATAR_KEYS).size).toBe(AVATARS.length);
    expect(new Set(AVATARS.map((a) => a.emoji)).size).toBe(AVATARS.length);
  });

  it("includes the demo children's pictures", () => {
    for (const c of DEMO_CHILDREN) expect(AVATAR_KEYS).toContain(c.avatarKey);
  });

  it("falls back safely for an unknown key", () => {
    expect(avatarFor("unknown").emoji).toBe("🙂");
  });
});
