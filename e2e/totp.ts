/**
 * Test helper only: works out the current 6-digit code an authenticator app would show
 * (standard TOTP, RFC 6238), so browser tests can complete two-step login. The real login
 * checks codes inside the login library.
 */
import { createHmac } from "node:crypto";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Decode(text: string): Buffer {
  let bits = "";
  for (const ch of text.replace(/=+$/, "").toUpperCase()) {
    bits += BASE32.indexOf(ch).toString(2).padStart(5, "0");
  }
  const bytes = bits.match(/.{8}/g) ?? [];
  return Buffer.from(bytes.map((b) => parseInt(b, 2)));
}

export function totp(key: Buffer, now = Date.now()): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30_000)));
  const h = createHmac("sha1", key).update(counter).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/** The made-up demo admin's key (see DEMO_ADMIN_TOTP_SECRET in src/db/seed.ts). */
export const demoAdminCode = () => totp(Buffer.from("learnersdemoadminmadeupsecret001"));
