import { describe, expect, it } from "vitest";
import { hashPin, PinSchema, verifyPin } from "./pin";

describe("PIN hashing", () => {
  it("never stores the PIN itself and verifies correctly", async () => {
    const h = await hashPin("1234");
    expect(h).not.toContain("1234");
    expect(h.startsWith("$argon2")).toBe(true);
    expect(await verifyPin(h, "1234")).toBe(true);
    expect(await verifyPin(h, "1235")).toBe(false);
  });

  it("gives different hashes for the same PIN (salted)", async () => {
    expect(await hashPin("1234")).not.toBe(await hashPin("1234"));
  });

  it("only accepts exactly 4 digits", async () => {
    for (const bad of ["123", "12345", "abcd", "12 4", ""]) {
      expect(PinSchema.safeParse(bad).success).toBe(false);
    }
    await expect(hashPin("12a4")).rejects.toThrow();
    expect(await verifyPin(await hashPin("0000"), "000")).toBe(false);
  });

  it("returns false (not an error) for a corrupted hash", async () => {
    expect(await verifyPin("not-a-hash", "1234")).toBe(false);
  });
});
