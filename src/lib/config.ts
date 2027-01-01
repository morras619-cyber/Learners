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
 *
 * One application (founder directive, 22 December 2026): approved, finished features are ON by
 * default in every environment, production included. Their switches stay only as operational
 * kill switches (set to "false" to turn one off). Which content a child sees is decided by its
 * approval status, never by a feature switch. Only genuine safeguards are refused in production:
 * draft content, the research shadow engine, test-only utilities and in-memory email.
 */
import { z } from "zod";
import { isLocalDatabase } from "./local-database";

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
   * a subject pack. On by default everywhere, production included (founder directive,
   * 22 December 2026); TEACHING_ENGINE=false is a kill switch.
   */
  teachingEngine: boolean;
  /**
   * Early help (src/learning/early-help.ts): a different teaching scene after three unsuccessful
   * teaching sittings. On by default everywhere, production included (founder directive,
   * 22 December 2026); EARLY_HELP=false is a kill switch.
   */
  earlyHelp: boolean;
  /**
   * The connected Pizza Shop game (phone route and website page). On by default everywhere,
   * production included (founder directive, 22 December 2026); PIZZA_SHOP=false is a kill
   * switch. Its game tables must exist: a database without the Pizza Shop migration must apply
   * it first (docs/release/production-readiness.md) or set PIZZA_SHOP=false.
   */
  pizzaShop: boolean;
  /**
   * Engine v4.4, the one reteaching policy (founder decisions 268-270; docs/specs/reteach-policy.md),
   * for NEW teaching journeys, including skill-gap journeys without a confirmed mix-up. OFF by
   * default everywhere until its safeguards are corrected (FD-0069, 22 December 2026; issue #51):
   * engine v4.3 is the stable default. Controlled synthetic testing only, never real children:
   * RETEACH_V44=true can be set on the preview, development and test, and production refuses to
   * start with it. It does not decide which content a child sees: that is the content's approval
   * status. Journeys keep the rules they started with.
   */
  reteachV44: boolean;
  /**
   * Engine v4.5, teaching on the same day (founder, 22 December 2026; src/learning/engine/
   * same-day-rules.ts on rc/brain): v4.4 plus same-skill check-up follow-ups, a journey the day a
   * difficulty is observed, guided practice and another way on the same day, for NEW journeys.
   * OFF by default everywhere until its safeguards are corrected (FD-0067, FD-0069; issue #51):
   * not complete or commercially ready. Controlled synthetic testing only, never real children:
   * TEACHING_V45=true can be set on the preview, development and test, and production refuses to
   * start with it. Used only together with RETEACH_V44 (v4.5 builds on v4.4).
   */
  teachingV45: boolean;
  /**
   * The intelligent homepage (A-PLN-2, #38; docs/specs/intelligent-homepage.md): one invitation
   * from the shared recommendation planner on the wooden board, and the six approved LE2
   * destinations. OFF by default everywhere until it is independently verified and the founder
   * approves it (founder, 24 December 2026). Off, the child home is exactly as before. Made-up
   * children only: INTELLIGENT_HOME=true can be set locally and on the preview, and production
   * refuses to start with it.
   */
  intelligentHome: boolean;
  /**
   * Parent Dashboard V1.0 (WP10, issue #67; docs/specs/parent-dashboard-v1.md): the approved
   * design as the parent's first page, fed by the same accounts as the other parent pages. OFF by
   * default everywhere until it is independently reviewed and the founder switches it on. Needs
   * INTELLIGENT_HOME; made-up children only, and production refuses to start with it.
   */
  parentDashboard: boolean;
  /**
   * LE8.01: the server doors of the phone's parent area (/api/mobile/v1/parent/). OFF by default
   * everywhere, and production refuses to start with it: how a parent signs in on the phone waits
   * for the founder and a security review (D2, open question 430). Off, every route answers 404.
   * On, a route still needs the website's own parent sign-in; it never signs anybody in, and a
   * child's or linked phone's token is always refused. Made-up families only.
   */
  mobileParentArea: boolean;
  /**
   * A-B51-3, the first Grade 6 fractions slice of issue #51 (FD-0076 D1-D6, FD-0078): NEW
   * journeys of a pack that has them use the rules version "v4.3-b51" (v4.3 plus failed-strategy
   * protection, review checkpoints and participation-only delivery). OFF by default in every
   * environment until A-B51-4 verifies it and the founder activates it (A-B51-5). Controlled
   * synthetic testing only, never real children: production refuses to start with it, and so
   * does any environment with RETEACH_V44=true as well (v4.3-b51 builds on v4.3, not v4.4).
   * Off, new journeys get exactly the pack's v4.3 rules. Journeys keep the rules they started with.
   */
  b51Slice1: boolean;
  /**
   * Question 357 (FD-0086): with `b51Slice1`, new journeys also ask the transfer check
   * ("v4.3-b51-transfer"). OFF by default in every environment, refused in production, and refused
   * without B51_SLICE1. Controlled synthetic testing only.
   */
  b51Transfer: boolean;
  /**
   * Question 452 (PROPOSED, not approved): with `b51Slice1`, new journeys ask a kind of question
   * missed on two different days once more before "can do it alone" ("v4.3-b51-kind"). OFF by
   * default in every environment, refused in production, without B51_SLICE1, and together with
   * B51_TRANSFER (not tested together). Controlled synthetic testing only.
   */
  b51RepeatedKind: boolean;
  /**
   * WP05 (issues #90 and #51): with `b51Slice1`, new journeys follow the one consolidated line
   * ("v4.3-b51-joined"): the slice, the transfer check, the PROPOSED repeated-kind rule and the
   * corrections approved for the new Brain. OFF by default in every environment, refused in
   * production, without B51_SLICE1, and together with either single step. Made-up children only.
   */
  b51Joined: boolean;
  /**
   * UEI2 (issue #6, FD-0124): the areas of the Brain's register that are still a pilot
   * (src/learning/brain-areas.ts), now Grade 6 comparing decimals. OFF by default in every
   * environment. Made-up children only: the app refuses to start with it in production, or with a
   * database that is not on this machine. Off, everything is exactly as without the pilot. On, only
   * the child's own progress and next step know of it: every page, plan and message for a parent,
   * and the study plan they share with the child, stays as with it off.
   */
  ueiPilot: boolean;
  /**
   * SKILL_STEP=true: one shared step for every subject (UEI4 to UEI10, issue #6, FD-0127): after help,
   * the same kind of question again, alone, and once more after a real break. Off by default. For
   * made-up children, locally and on the preview; production refuses to start with it.
   */
  skillStep: boolean;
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
  INTELLIGENT_HOME: booleanString.optional(),
  PARENT_DASHBOARD: booleanString.optional(),
  MOBILE_PARENT_AREA: booleanString.optional(),
  B51_SLICE1: booleanString.optional(),
  B51_TRANSFER: booleanString.optional(),
  B51_REPEATED_KIND: booleanString.optional(),
  B51_JOINED: booleanString.optional(),
  // FD-0124 (#6): the Brain's pilot areas (src/learning/brain-areas.ts).
  UEI_PILOT: booleanString.optional(),
  SKILL_STEP: booleanString.optional(),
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
  if (e.TEST_ENVIRONMENT && (isProduction || e.VERCEL || e.VERCEL_ENV)) {
    problems.push(
      "TEST_ENVIRONMENT=temporary in production or on Vercel. The preview's \"pretend a day has " +
        'passed" control is for the temporary test environment only.',
    );
  }
  // FD-0069: the newer engines are for controlled synthetic testing only, never real children.
  if (isProduction && e.RETEACH_V44) {
    problems.push(
      "RETEACH_V44 is true in production. Engine v4.4 is for controlled synthetic testing only " +
        "until its safeguards pass and the founder approves it (FD-0069, issue #51).",
    );
  }
  if (isProduction && e.TEACHING_V45) {
    problems.push(
      "TEACHING_V45 is true in production. Engine v4.5 is for controlled synthetic testing only " +
        "until its safeguards pass and the founder approves it (FD-0067, FD-0069, issue #51).",
    );
  }
  if (isProduction && e.INTELLIGENT_HOME) {
    problems.push(
      "INTELLIGENT_HOME is true in production. The intelligent homepage stays off until it is " +
        "independently verified and the founder approves it (A-PLN-2, issue #38).",
    );
  }
  if (e.PARENT_DASHBOARD && (isProduction || !e.INTELLIGENT_HOME)) {
    problems.push(
      isProduction
        ? "PARENT_DASHBOARD is true in production. The parent dashboard stays off until it is " +
            "independently reviewed and the founder approves its release (issue #67)."
        : "PARENT_DASHBOARD needs INTELLIGENT_HOME=true: it shows the same accounts of learning.",
    );
  }
  if (isProduction && e.MOBILE_PARENT_AREA) {
    problems.push(
      "MOBILE_PARENT_AREA is true in production. The phone's parent area stays closed until the " +
        "founder has chosen how a parent signs in on the phone, after a security review (D2).",
    );
  }
  // A-B51-3: the first slice of issue #51 is off and refused in production until A-B51-5.
  if (isProduction && e.B51_SLICE1) {
    problems.push(
      "B51_SLICE1 is true in production. The first Grade 6 fractions slice of issue #51 is for " +
        "controlled synthetic testing only until it is verified (A-B51-4) and the founder " +
        "activates it (A-B51-5).",
    );
  }
  if (isProduction && e.B51_TRANSFER) {
    problems.push(
      "B51_TRANSFER is true in production. The transfer check of issue #51 is for controlled " +
        "synthetic testing only until it is verified and the founder activates it.",
    );
  }
  if (e.B51_TRANSFER && !e.B51_SLICE1) {
    problems.push(
      "B51_TRANSFER is true without B51_SLICE1, which it builds on. Set both or neither.",
    );
  }
  if (isProduction && e.B51_REPEATED_KIND) {
    problems.push(
      "B51_REPEATED_KIND is true in production. The repeated-kind rule (question 452) is a " +
        "proposal for controlled synthetic testing only until the founder approves it.",
    );
  }
  if (e.B51_REPEATED_KIND && (!e.B51_SLICE1 || e.B51_TRANSFER)) {
    problems.push(
      "B51_REPEATED_KIND needs B51_SLICE1, which it builds on, and B51_TRANSFER off: the two " +
        "were not tested together.",
    );
  }
  if (isProduction && e.B51_JOINED) {
    problems.push(
      "B51_JOINED is true in production. The consolidated Brain of issue #51 is for controlled " +
        "synthetic testing only until it is reviewed and the founder activates it.",
    );
  }
  if (e.B51_JOINED && (!e.B51_SLICE1 || e.B51_TRANSFER || e.B51_REPEATED_KIND)) {
    problems.push(
      "B51_JOINED needs B51_SLICE1, which it builds on, and B51_TRANSFER and B51_REPEATED_KIND " +
        "off: it already has both steps.",
    );
  }
  if (e.UEI_PILOT && (isProduction || !isLocalDatabase(e.DATABASE_URL))) {
    problems.push(
      "UEI_PILOT is true in production or with a hosted database. The Brain's pilot areas are for " +
        "made-up children only, in a database on this machine, until they are independently " +
        "reviewed and the founder approves them (issue #6, FD-0124).",
    );
  }
  if (isProduction && e.SKILL_STEP) {
    problems.push(
      "SKILL_STEP is true in production. The shared skill step is for controlled testing with " +
        "made-up children until it is reviewed and the founder approves it (issue #6, FD-0127).",
    );
  }
  if (e.B51_SLICE1 && e.RETEACH_V44) {
    problems.push(
      "B51_SLICE1 and RETEACH_V44 are both true. The first slice of issue #51 builds on engine " +
        "v4.3, not v4.4: switch one of them off.",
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
    // Approved features: on unless switched off (founder directive, 22 December 2026).
    teachingEngine: e.TEACHING_ENGINE ?? true,
    earlyHelp: e.EARLY_HELP ?? true,
    pizzaShop: e.PIZZA_SHOP ?? true,
    // FD-0069: engine v4.3 is the stable default until issue #51 is resolved.
    reteachV44: e.RETEACH_V44 ?? false,
    // FD-0067, FD-0069: v4.5 off by default until issue #51 is resolved.
    teachingV45: e.TEACHING_V45 ?? false,
    // A-PLN-2 (#38): off until verified and approved.
    intelligentHome: e.INTELLIGENT_HOME ?? false,
    parentDashboard: e.PARENT_DASHBOARD ?? false,
    // LE8.01: closed until a parent's sign-in on the phone is decided (D2).
    mobileParentArea: e.MOBILE_PARENT_AREA ?? false,
    // A-B51-3: off by default everywhere until A-B51-5.
    b51Slice1: e.B51_SLICE1 ?? false,
    b51Transfer: e.B51_TRANSFER ?? false,
    b51RepeatedKind: e.B51_REPEATED_KIND ?? false,
    b51Joined: e.B51_JOINED ?? false,
    // FD-0124 (#6): made-up children only, until reviewed and approved.
    ueiPilot: e.UEI_PILOT ?? false,
    skillStep: e.SKILL_STEP ?? false,
    // Defence in depth (review N1): also only against a database on this machine, never a
    // hosted one, whatever else is set.
    previewDayShift:
      e.TEST_ENVIRONMENT === "temporary" && !isProduction && isLocalDatabase(e.DATABASE_URL),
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
