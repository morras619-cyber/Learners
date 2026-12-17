/**
 * Child PINs. Hashed with argon2 via a vetted library; we never write our own crypto.
 */
import { hash, verify } from "@node-rs/argon2";
import { z } from "zod";

/** A PIN is exactly 4 digits. */
export const PinSchema = z.string().regex(/^\d{4}$/, { error: "PIN must be 4 digits" });

export async function hashPin(pin: string): Promise<string> {
  return hash(PinSchema.parse(pin));
}

export async function verifyPin(pinHash: string, pin: string): Promise<boolean> {
  if (!PinSchema.safeParse(pin).success) return false;
  try {
    return await verify(pinHash, pin);
  } catch {
    return false;
  }
}
