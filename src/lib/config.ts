/**
 * App configuration, read from environment variables and checked with Zod.
 *
 * Every part of the app must read settings through `getConfig()`, never from
 * `process.env` directly, so the safety rules below are applied everywhere.
 *
 * Safety rules enforced here:
 *  - ALLOW_DRAFT_CONTENT defaults to false in production (true elsewhere).
 *  - In production, ALLOW_DRAFT_CONTENT=true makes the app refuse to start,
 *    unless ALLOW_DRAFT_CONTENT_IN_PRODUCTION_I_UNDERSTAND=yes is also set.
 *  - In production, the example AUTH_SECRET and non-https APP_URL are rejected.
 */
import { z } from "zod";

export const PLACEHOLDER_AUTH_SECRET = "replace-me-with-a-long-random-string-at-least-32-chars";
export const DRAFT_OVERRIDE_VAR = "ALLOW_DRAFT_CONTENT_IN_PRODUCTION_I_UNDERSTAND";

/**
 * "preview" = a hosted test link (e.g. a Vercel preview deployment) with made-up data only.
 * It gets production-grade security checks, but drafts are allowed (with the prototype banner).
 */
export type AppEnv = "development" | "test" | "preview" | "production";

export type AppConfig = {
  appEnv: AppEnv;
  isProduction: boolean;
  databaseUrl: string;
  /**
   * A direct (not pooled) address of the same database, for work that must keep one connection:
   * migrations and the curriculum import lock. Neon provides it as DATABASE_URL_UNPOOLED;
   * locally it is DATABASE_URL itself.
   */
  databaseUrlDirect: string;
  appUrl: string;
  authSecret: string;
  smtp: { host: string; port: number; from: string; user?: string; pass?: string; secure: boolean };
  /** "smtp" sends real email (Mailpit locally); "memory" keeps emails in memory for tests. */
  mailTransport: "smtp" | "memory";
  /**
   * May learners see content that is not yet approved (draft or in review)? Approved content
   * (founder or teacher basis, founder decision 22 December 2026) is always shown.
   */
  allowDraftContent: boolean;
  /**
   * Stage 47: notifications on the phone (standard web push). Our own key pair, made once with
   * `npm run push:keys`; null when not set (the app then offers no notifications).
   */
  push: { publicKey: string; privateKey: string; subject: string } | null;
  /**
   * The next diagnostic engine (src/learning/next) in SHADOW mode: it may run alongside the
   * Learning Brain on the same answers, for comparison only. It never changes a conclusion, a
   * child's screen or what is stored; its results show only in the labelled "Test view" on the
   * parent learning page. Founder, 10 December 2026: on in development, test and preview for
   * testing in the app; off and refused in production.
   */
  nextEngineShadow: boolean;
  /**
   * The shared teaching engine (src/learning/engine) as the decision-maker for skills that have
   * a subject pack (today Grade 6 fractions only). Founder, 10 December 2026: on in development
   * and preview, OFF in production; switching it on in production needs separate approval, so
   * the app refuses to start with it true there.
   */
  teachingEngine: boolean;
  /**
   * Early help (src/learning/early-help.ts): a different teaching scene after three unsuccessful
   * teaching sittings. Founder, 19 December 2026: a proposal under evaluation. On by default in
   * development, test and preview, never in production (the app refuses to start with it true).
   */
  earlyHelp: boolean;
  /**
   * The connected Pizza Shop game (phone route and website page). Founder, 18 December 2026:
   * built for the test environment; OFF unless PIZZA_SHOP=true, and refused in production. Off by
   * default so a hosted preview, whose database has no game tables, never offers it.
   */
  pizzaShop: boolean;
  /**
   * Engine v4.4, the one reteaching policy (founder decisions 268-270, 22 December 2026;
   * docs/specs/reteach-policy.md), for NEW teaching journeys, including skill-gap journeys
   * without a confirmed mix-up. Not approved for real learners: only where draft content is
   * allowed, or in the private release candidate (the temporary test environment,
   * TEST_ENVIRONMENT=temporary, founder decision 22 December 2026: "I approve D1–D3 for
   * integration and activation in the private release candidate"); OFF unless RETEACH_V44=true
   * (so journeys and tests that expect v4.3 keep it), and refused in production. Journeys keep
   * the rules they started with.
   */
  reteachV44: boolean;
  /**
   * Engine v4.5, teaching on the same day (founder, 22 December 2026; src/learning/engine/
   * same-day-rules.ts): v4.4 plus same-skill check-up follow-ups, a journey the day a difficulty
   * is observed, guided practice and another way on the same day. For NEW journeys, only where
   * draft content is allowed, OFF unless TEACHING_V45=true, and refused in production.
   */
  teachingV45: boolean;
  /**
   * "Pretend a day has passed" (preview only, 22 December 2026): a control that moves ONE made-up
   * child's learning dates back a day, so the founder can walk a teaching journey's days in one
   * sitting. True only in the temporary test environment (TEST_ENVIRONMENT=temporary); the app
   * refuses to start with it in production or on Vercel.
   */
  previewDayShift: boolean;
};

export class ConfigError extends Error {
  constructor(problems: string[]) {
    super(
      "The app cannot start because its configuration is invalid:\n" +
        problems.map((p) => `  - ${p}`).join("\n"),
    );
    this.name = "ConfigError";
  }
}

/** Accepts exactly "true" or "false" (any case, surrounding spaces ignored). */
const booleanString = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.enum(["true", "false"], { error: 'must be "true" or "false"' }))
  .transform((v) => v === "true");

const envSchema = z.object({
  APP_ENV: z.enum(["development", "test", "preview", "production"]).optional(),
  NODE_ENV: z.string().optional(),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// URL" }),
  DATABASE_URL_UNPOOLED: z
    .url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// URL" })
    .optional(),
  APP_URL: z.url({ protocol: /^https?$/, error: "must be an http(s):// URL" }),
  AUTH_SECRET: z.string().min(32, { error: "must be at least 32 characters" }),
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  MAIL_FROM: z.string().min(1).default("Wraggies <no-reply@localhost>"),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: booleanString.optional(),
  MAIL_TRANSPORT: z.enum(["smtp", "memory"]).optional(),
  ALLOW_DRAFT_CONTENT: booleanString.optional(),
  NEXT_ENGINE_SHADOW: booleanString.optional(),
  TEACHING_ENGINE: booleanString.optional(),
  EARLY_HELP: booleanString.optional(),
  PIZZA_SHOP: booleanString.optional(),
  RETEACH_V44: booleanString.optional(),
  TEACHING_V45: booleanString.optional(),
  TEST_ENVIRONMENT: z.enum(["temporary"], { error: 'must be "temporary" or unset' }).optional(),
  VERCEL: z.string().optional(),
  VERCEL_ENV: z.string().optional(),
  [DRAFT_OVERRIDE_VAR]: z.string().optional(),
  // Stage 47: web push keys (base64url). Both or neither.
  VAPID_PUBLIC_KEY: z
    .string()
    .regex(/^[A-Za-z0-9_-]{80,100}$/, { error: "must be a base64url public key" })
    .optional(),
  VAPID_PRIVATE_KEY: z
    .string()
    .regex(/^[A-Za-z0-9_-]{40,50}$/, { error: "must be a base64url private key" })
    .optional(),
});

type Env = Record<string, string | undefined>;

/** Pure function: turns an environment object into a checked config, or throws ConfigError. */
/** Whether a database address is on this machine (localhost, 127.0.0.1 or ::1). */
function localDb(url: string): boolean {
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function parseConfig(env: Env): AppConfig {
  // Treat empty strings as "not set", so `FOO=` in a .env file behaves like a missing value.
  const cleaned: Env = Object.fromEntries(
    Object.entries(env).filter(([, v]) => v !== undefined && v.trim() !== ""),
  );

  // On Vercel, the platform tells us the deployment type and its web address.
  if (!cleaned.APP_ENV && cleaned.VERCEL_ENV === "preview") cleaned.APP_ENV = "preview";
  if (!cleaned.APP_ENV && cleaned.VERCEL_ENV === "production") cleaned.APP_ENV = "production";
  const vercelHost = cleaned.VERCEL_BRANCH_URL ?? cleaned.VERCEL_URL;
  if (!cleaned.APP_URL && vercelHost) cleaned.APP_URL = `https://${vercelHost}`;

  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    throw new ConfigError(
      result.error.issues.map((i) => `${i.path.join(".") || "(env)"}: ${i.message}`),
    );
  }
  const e = result.data;

  // If APP_ENV is not given, fall back to NODE_ENV. A server started with
  // `next start` has NODE_ENV=production, so a forgotten APP_ENV fails safe.
  const appEnv: AppEnv =
    e.APP_ENV ??
    (e.NODE_ENV === "production" ? "production" : e.NODE_ENV === "test" ? "test" : "development");
  const isProduction = appEnv === "production";

  const allowDraftContent = e.ALLOW_DRAFT_CONTENT ?? !isProduction;

  const problems: string[] = [];
  const isHosted = isProduction || appEnv === "preview";
  if (isHosted) {
    if (e.AUTH_SECRET === PLACEHOLDER_AUTH_SECRET) {
      problems.push(
        "AUTH_SECRET is still the example value from .env.example. Generate a real one.",
      );
    }
    if (!e.APP_URL.startsWith("https://")) {
      problems.push(`APP_URL must use https:// in ${appEnv}.`);
    }
  }
  if (isProduction) {
    if (allowDraftContent && e[DRAFT_OVERRIDE_VAR] !== "yes") {
      problems.push(
        `ALLOW_DRAFT_CONTENT is true in production. Learners would see draft content that nobody has approved. ` +
          `Set it to false, or, if you really mean it, also set ${DRAFT_OVERRIDE_VAR}=yes.`,
      );
    }
  }
  if (isProduction && e.NEXT_ENGINE_SHADOW) {
    problems.push(
      "NEXT_ENGINE_SHADOW is true in production. The next diagnostic engine is not approved for " +
        "production yet; it may only run in development, test and preview with made-up data.",
    );
  }
  if (isProduction && e.TEACHING_ENGINE) {
    problems.push(
      "TEACHING_ENGINE is true in production. The shared teaching engine is approved for " +
        "development and preview only; production needs the founder's separate approval.",
    );
  }
  if (isProduction && e.EARLY_HELP) {
    problems.push(
      "EARLY_HELP is true in production. Early help is a proposal under evaluation; production " +
        "needs the founder's separate approval.",
    );
  }
  if (isProduction && e.RETEACH_V44) {
    problems.push(
      "RETEACH_V44 is true in production. Engine v4.4 is approved for the private release " +
        "candidate only, not for real learners; production needs the founder's separate approval.",
    );
  }
  if (isProduction && e.TEACHING_V45) {
    problems.push(
      "TEACHING_V45 is true in production. Engine v4.5 is not yet approved for real learners; " +
        "production needs the founder's separate approval.",
    );
  }
  if (e.TEST_ENVIRONMENT && (isProduction || e.VERCEL || e.VERCEL_ENV)) {
    problems.push(
      "TEST_ENVIRONMENT=temporary in production or on Vercel. The preview's \"pretend a day has " +
        'passed" control is for the temporary test environment only.',
    );
  }
  if (isProduction && e.PIZZA_SHOP) {
    problems.push(
      "PIZZA_SHOP is true in production. The Pizza Shop is approved for the test environment " +
        "only; production needs the founder's separate approval.",
    );
  }
  if (isProduction && e.MAIL_TRANSPORT === "memory") {
    problems.push("MAIL_TRANSPORT=memory is only for tests; production must send real email.");
  }
  if (!!e.VAPID_PUBLIC_KEY !== !!e.VAPID_PRIVATE_KEY) {
    problems.push("Set both VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY, or neither.");
  }
  if (problems.length > 0) throw new ConfigError(problems);

  return {
    appEnv,
    isProduction,
    databaseUrl: e.DATABASE_URL,
    databaseUrlDirect: e.DATABASE_URL_UNPOOLED ?? e.DATABASE_URL,
    appUrl: e.APP_URL.replace(/\/+$/, ""),
    authSecret: e.AUTH_SECRET,
    smtp: {
      host: e.SMTP_HOST,
      port: e.SMTP_PORT,
      from: e.MAIL_FROM,
      user: e.SMTP_USER,
      pass: e.SMTP_PASS,
      secure: e.SMTP_SECURE ?? false,
    },
    mailTransport: e.MAIL_TRANSPORT ?? "smtp",
    allowDraftContent,
    push:
      e.VAPID_PUBLIC_KEY && e.VAPID_PRIVATE_KEY
        ? {
            publicKey: e.VAPID_PUBLIC_KEY,
            privateKey: e.VAPID_PRIVATE_KEY,
            // Push services want a way to reach the sender: our site's address (https only).
            subject: e.APP_URL.startsWith("https://")
              ? e.APP_URL.replace(/\/+$/, "")
              : "mailto:no-reply@localhost",
          }
        : null,
    nextEngineShadow: e.NEXT_ENGINE_SHADOW ?? !isProduction,
    teachingEngine: e.TEACHING_ENGINE ?? !isProduction,
    earlyHelp: !isProduction && (e.EARLY_HELP ?? true),
    pizzaShop: !isProduction && (e.PIZZA_SHOP ?? false),
    // The private release candidate (founder, 22 December 2026) runs with drafts off, so the
    // temporary test environment may use v4.4 too; never production.
    reteachV44:
      !isProduction &&
      (allowDraftContent || e.TEST_ENVIRONMENT === "temporary") &&
      (e.RETEACH_V44 ?? false),
    teachingV45:
      !isProduction &&
      (allowDraftContent || e.TEST_ENVIRONMENT === "temporary") &&
      (e.TEACHING_V45 ?? false),
    // Defence in depth (review N1): also only against a database on this machine, never a
    // hosted one, whatever else is set.
    previewDayShift: e.TEST_ENVIRONMENT === "temporary" && !isProduction && localDb(e.DATABASE_URL),
  };
}

let cached: AppConfig | undefined;

/** For tests only: forget the cached config so the next getConfig() re-reads process.env. */
export function resetConfigForTests() {
  cached = undefined;
}

/** The app's config, checked once and then reused. */
export function getConfig(): AppConfig {
  cached ??= parseConfig(process.env);
  return cached;
}
