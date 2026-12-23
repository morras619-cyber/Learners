/**
 * Input rules for the parent log-in forms, shared by the server (src/lib/auth.ts) and pages.
 * No server-only code here, so pages can use it too.
 */
import { z } from "zod";

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** The reset token the library makes: 24 letters and digits. */
export const ResetTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{16,128}$/);

/** What the "Forgot password?" form may send. */
export const RequestPasswordResetSchema = z
  .object({ email: z.email().max(254), redirectTo: z.string().max(200).optional() })
  .strict();

/** What the "Choose a new password" form may send. */
export const ResetPasswordSchema = z
  .object({
    token: ResetTokenSchema,
    newPassword: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX),
  })
  .strict();
