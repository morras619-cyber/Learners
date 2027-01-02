/**
 * Parent sign-in, built on Better Auth (a well-established library). We do not write our own
 * password hashing or session handling.
 *
 * - Email + password; the email must be verified before the parent can sign in.
 * - Passwords hashed with argon2. Sessions in HttpOnly, SameSite=Lax cookies (Secure on https).
 * - Requests are checked for the app's own origin (CSRF protection) and rate-limited.
 * - Sign-up requires agreeing to the current Terms and Privacy Notice; consent is recorded.
 * - Sensitive events are written to the audit log.
 * - Forgotten password: the library's own reset flow. The emailed link works once, for 1 hour,
 *   and is stored only as a one-way hash; the reply is the same whether or not the email has an
 *   account; a reset logs the parent out everywhere.
 */
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { z } from "zod";
import { getDb, type Db } from "@/db/client";
import { getConfig, type AppConfig } from "./config";
import { removeFamilyData } from "./account-deletion";
import { audit, type AuditAction } from "./audit";
import { giveAccountConsent } from "./consent";
import { sendMail } from "./mail";
import {
  existingAccountEmail,
  passwordChangedEmail,
  passwordResetEmail,
  verificationEmail,
} from "./mail-templates";
import { hashPassword, verifyPassword } from "./password";
import { loginRefused, signUpRefused } from "./preview-access";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  RequestPasswordResetSchema,
  ResetPasswordSchema,
} from "./auth-schemas";
import { hitRateLimit, LIMITS, maybePruneRateLimits } from "./rate-limit";
import {
  clearSignInTries,
  giveBackSignInTry,
  KNOWN_BROWSER_COOKIE,
  KNOWN_BROWSER_DAYS,
  knownBrowser,
  signInKey,
  takeSignInTry,
} from "./sign-in-limit";

export { PASSWORD_MAX, PASSWORD_MIN };

/** How long a password-reset link works. */
export const RESET_LINK_MINUTES = 60;

/** Extra fields the sign-up form must send. */
export const SignUpConsentSchema = z.object({
  acceptTerms: z.literal(true),
  acceptPrivacy: z.literal(true),
});

/**
 * Where a signed-in parent's own password is checked. The library's limits work per IP address
 * and only for web requests, not when our own code calls the library (security review, 26 December
 * 2026), so these also have a limit per parent, counted in the hook below for both.
 */
const PASSWORD_CHECKS = new Set([
  "/delete-user",
  "/change-password",
  "/verify-password",
  "/two-factor/enable",
  "/two-factor/disable",
  "/two-factor/get-totp-uri",
  "/two-factor/generate-backup-codes",
]);

/**
 * Two names the audit log's own list does not have yet: src/lib/audit.ts is read by the seed, so a
 * change there would make a new content version. Move them there with the next one.
 */
type PasswordAction = "account.delete_failed" | "auth.password_check_failed";

/** Written down with IDs and a reason only. */
const auditPasswordCheck = (db: Db, path: string, userId: string, reason: string) =>
  audit(db, {
    action: (path === "/delete-user"
      ? "account.delete_failed"
      : "auth.password_check_failed") satisfies PasswordAction as string as AuditAction,
    actorType: "parent",
    actorUserId: userId,
    targetType: "user",
    targetId: userId,
    metadata: { reason },
  });

export function createAuth(db: Db, cfg: AppConfig) {
  /** The try of each log-in now being checked, to give it back if the password was right. */
  const signInTries = new WeakMap<object, { key: string; at: Date }>();
  /** Whose password each reset now being answered was for (the library does not hand it on). */
  const resetEmails = new WeakMap<object, string>();
  const knownBrowserCookie = {
    httpOnly: true,
    sameSite: "lax",
    secure: cfg.appUrl.startsWith("https://"),
    path: "/",
    maxAge: KNOWN_BROWSER_DAYS * 24 * 60 * 60,
  } as const;
  const options = {
    appName: "Wraggies",
    baseURL: cfg.appUrl,
    secret: cfg.authSecret,
    trustedOrigins: [cfg.appUrl],
    database: prismaAdapter(db, { provider: "postgresql" }),
    telemetry: { enabled: false },
    advanced: {
      database: { generateId: "uuid" },
      cookiePrefix: "learners",
      useSecureCookies: cfg.appUrl.startsWith("https://"),
      // Always check that requests come from our own site (CSRF protection). The library turns
      // this off under test runners by default; we keep it on so tests check the real thing.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
    user: {
      additionalFields: {
        // Never accepted from the sign-up form: nobody can make themselves an admin.
        role: { type: "string", required: false, defaultValue: "parent", input: false },
      },
      // Parents can delete their whole account (always with their password, see hooks below).
      // Children only this parent looks after are deleted first, with all their data.
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          await removeFamilyData(db, user.id);
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refreshed at most once a day
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      autoSignIn: false,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
      password: { hash: hashPassword, verify: verifyPassword },
      revokeSessionsOnPasswordReset: true,
      // Someone tried to register with an email that already has an account. The page shows
      // the same "check your email" message either way, so it does not reveal who has an
      // account; the real owner is told instead.
      onExistingUserSignUp: async ({ user }) => {
        await sendMail({ to: user.email, ...existingAccountEmail() });
      },
      // Forgotten password. The library answers "check your email" whether or not the address
      // has an account. The link goes to our own page, which sends the token back with the new
      // password; at most 3 emails an hour per account, however many people ask.
      resetPasswordTokenExpiresIn: RESET_LINK_MINUTES * 60,
      sendResetPassword: async ({ user, token }) => {
        const allowed = await hitRateLimit(db, `pwreset:${user.id}`, LIMITS.passwordResetPerParent);
        await audit(db, {
          action: "auth.password_reset_requested",
          actorType: "anonymous",
          targetType: "user",
          targetId: user.id,
          metadata: { emailSent: allowed },
        });
        if (!allowed) return;
        const url = `${cfg.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
        await sendMail({ to: user.email, ...passwordResetEmail(url, RESET_LINK_MINUTES) });
      },
      onPasswordReset: async ({ user }, request) => {
        if (request) resetEmails.set(request, user.email);
        await clearSignInTries(db, cfg.authSecret, user.email);
        await audit(db, {
          action: "auth.password_reset_completed",
          actorType: "parent",
          actorUserId: user.id,
          targetType: "user",
          targetId: user.id,
        });
        await sendMail({ to: user.email, ...passwordChangedEmail(cfg.appUrl) });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60, // 1 hour
      sendVerificationEmail: async ({ user, url }) => {
        await sendMail({ to: user.email, ...verificationEmail(url) });
      },
      afterEmailVerification: async (user) => {
        await audit(db, {
          action: "auth.email_verified",
          actorType: "parent",
          actorUserId: user.id,
          targetType: "user",
          targetId: user.id,
        });
      },
    },
    verification: {
      // Password-reset tokens are kept only as a one-way hash, so a copy of the database
      // cannot be used to reset anyone's password.
      storeIdentifier: { default: "plain", overrides: { "reset-password:": "hashed" } },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "rateLimit",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 3 },
        "/send-verification-email": { window: 60, max: 3 },
        "/request-password-reset": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 5 },
        "/delete-user": { window: 60, max: 5 },
        "/two-factor/verify-totp": { window: 60, max: 5 },
        "/two-factor/verify-backup-code": { window: 60, max: 5 },
        "/two-factor/enable": { window: 60, max: 5 },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // Data minimisation: we never store a name or picture for parents.
          before: async (user) => ({ data: { ...user, name: "", image: null } }),
          after: async (user) => {
            await audit(db, {
              action: "auth.signup",
              actorType: "parent",
              actorUserId: user.id,
              targetType: "user",
              targetId: user.id,
            });
            await giveAccountConsent(db, user.id);
          },
        },
      },
      session: {
        create: {
          // Data minimisation: do not keep IP address or browser details with the session.
          before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }),
          after: async (session) => {
            await audit(db, {
              action: "auth.login",
              actorType: "parent",
              actorUserId: session.userId,
              targetType: "session",
              targetId: session.id,
            });
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        // Clean up old counters on log-ins and sign-ups (not on page loads, which also pass here).
        if (
          ctx.path === "/sign-in/email" ||
          ctx.path === "/sign-up/email" ||
          ctx.path === "/request-password-reset"
        ) {
          await maybePruneRateLimits(db);
        }
        // The hosted preview is for made-up families only (#113): refused before anything is stored
        // and before any password is looked at.
        if (ctx.path === "/sign-up/email" && signUpRefused(cfg, ctx.body?.email)) {
          throw new APIError("FORBIDDEN", {
            message: "This is a test version: real families cannot sign up here.",
            code: "MADE_UP_ONLY",
          });
        }
        if (ctx.path === "/sign-in/email" && loginRefused(cfg, ctx.body?.email)) {
          throw new APIError("FORBIDDEN", {
            message: "The demo login is not used on this test version.",
            code: "DEMO_CLOSED",
          });
        }
        if (ctx.path === "/sign-in/email" && typeof ctx.body?.email === "string") {
          const cookie = await ctx.getSignedCookie(KNOWN_BROWSER_COOKIE, cfg.authSecret);
          const at = new Date();
          const key = signInKey(cfg.authSecret, ctx.body.email, cookie || null, at);
          if (!(await takeSignInTry(db, key, at))) {
            await audit(db, {
              action: "auth.login_failed",
              actorType: "anonymous",
              metadata: { reason: "TOO_MANY_TRIES" },
            });
            throw new APIError("TOO_MANY_REQUESTS", {
              message: "Too many tries. Please wait 15 minutes.",
              code: "TOO_MANY_TRIES",
            });
          }
          signInTries.set(ctx.context, { key, at });
        }
        if (ctx.path === "/request-password-reset") {
          if (!RequestPasswordResetSchema.safeParse(ctx.body).success) {
            throw new APIError("BAD_REQUEST", {
              message: "Please check your email address.",
              code: "INVALID_EMAIL",
            });
          }
        }
        if (ctx.path === "/reset-password") {
          if (ctx.query?.token !== undefined) {
            throw new APIError("BAD_REQUEST", { message: "Send the token in the form only." });
          }
          const parsed = ResetPasswordSchema.safeParse(ctx.body);
          if (!parsed.success) {
            const badPassword = parsed.error.issues.some((i) => i.path[0] === "newPassword");
            throw new APIError("BAD_REQUEST", {
              message: badPassword
                ? "Please choose a password of 10 to 128 characters."
                : "Invalid link.",
              code: badPassword ? "PASSWORD_LENGTH" : "INVALID_TOKEN",
            });
          }
        }
        if (ctx.path === "/sign-up/email") {
          if (!SignUpConsentSchema.safeParse(ctx.body).success) {
            throw new APIError("BAD_REQUEST", {
              message: "You need to agree to the Terms and the Privacy Notice.",
              code: "CONSENT_REQUIRED",
            });
          }
          if (typeof ctx.body?.name === "string" && ctx.body.name !== "") {
            throw new APIError("BAD_REQUEST", { message: "Name is not collected." });
          }
        }
        if (ctx.path === "/delete-user") {
          // The library would also accept a request without a password; we never do.
          const password = (ctx.body as { password?: unknown } | undefined)?.password;
          if (typeof password !== "string" || password === "" || ctx.body?.token) {
            throw new APIError("BAD_REQUEST", {
              message: "Your password is needed to delete your account.",
              code: "PASSWORD_REQUIRED",
            });
          }
        }
        if (PASSWORD_CHECKS.has(ctx.path)) {
          const session = await getSessionFromCtx(ctx).catch(() => null);
          // Deleting has its own count. The password is not looked at once the tries are used up.
          const key = ctx.path === "/delete-user" ? "delete" : "password";
          if (
            session &&
            !(await hitRateLimit(db, `${key}:${session.user.id}`, LIMITS.passwordChecksPerParent))
          ) {
            await auditPasswordCheck(db, ctx.path, session.user.id, "TOO_MANY_TRIES");
            throw new APIError("TOO_MANY_REQUESTS", {
              message: "Too many tries. Please wait 15 minutes.",
              code: "TOO_MANY_TRIES",
            });
          }
        }
        if (ctx.path === "/sign-out") {
          // Record who is logging out before the session is removed.
          const session = await getSessionFromCtx(ctx).catch(() => null);
          if (session) {
            await audit(db, {
              action: "auth.logout",
              actorType: "parent",
              actorUserId: session.user.id,
              targetType: "session",
              targetId: session.session.id,
            });
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (PASSWORD_CHECKS.has(ctx.path)) {
          const returned = ctx.context.returned;
          if (returned instanceof APIError && returned.body?.code === "INVALID_PASSWORD") {
            const session = await getSessionFromCtx(ctx).catch(() => null);
            if (session)
              await auditPasswordCheck(db, ctx.path, session.user.id, "INVALID_PASSWORD");
          }
        }
        // A right password, a confirmed email or a new password through the emailed link: from now on
        // this browser has its own, fresh count for that account (#129).
        if (!(ctx.context.returned instanceof APIError)) {
          const email =
            ctx.path === "/sign-in/email"
              ? (ctx.body?.email as string | undefined)
              : ctx.path === "/verify-email"
                ? ctx.context.newSession?.user.email
                : ctx.path === "/reset-password" && ctx.request
                  ? resetEmails.get(ctx.request)
                  : undefined;
          if (email) {
            const value = knownBrowser(cfg.authSecret, email);
            await ctx.setSignedCookie(
              KNOWN_BROWSER_COOKIE,
              value,
              cfg.authSecret,
              knownBrowserCookie,
            );
          }
          if (ctx.path === "/delete-user") {
            ctx.setCookie(KNOWN_BROWSER_COOKIE, "", { ...knownBrowserCookie, maxAge: 0 });
          }
        }
        if (ctx.path === "/sign-in/email") {
          const returned = ctx.context.returned;
          const code = returned instanceof APIError ? returned.body?.code : null;
          const tried = signInTries.get(ctx.context);
          // The library looks at the password before it asks for a confirmed email.
          if (tried && (code === null || code === "EMAIL_NOT_VERIFIED")) {
            await giveBackSignInTry(db, tried.key, tried.at);
          }
          if (returned instanceof APIError) {
            await audit(db, {
              action: "auth.login_failed",
              actorType: "anonymous",
              metadata: { reason: String(returned.body?.code ?? returned.status) },
            });
          }
        }
      }),
    },
    plugins: [
      // Two-step login with an authenticator app. Required for admins (see requireAdmin);
      // after 10 wrong codes the account is locked for 15 minutes.
      twoFactor({
        issuer: "Wraggies",
        // The library's default keeps backup codes as plain text; we encrypt them.
        backupCodeOptions: { storeBackupCodes: "encrypted" },
      }),
      nextCookies(), // must stay last
    ],
  } satisfies BetterAuthOptions;

  return betterAuth(options);
}

export type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { learnersAuth?: Auth };

export function getAuth(): Auth {
  globalForAuth.learnersAuth ??= createAuth(getDb(), getConfig());
  return globalForAuth.learnersAuth;
}
