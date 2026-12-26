/** Parent passwords: argon2 via a vetted library (never our own crypto). */
import { hash, verify } from "@node-rs/argon2";

export const hashPassword = (password: string) => hash(password);

export async function verifyPassword({ hash: h, password }: { hash: string; password: string }) {
  try {
    return await verify(h, password);
  } catch {
    return false;
  }
}
