/**
 * Server error log (monitoring without paid services). Each error becomes ONE line of JSON on
 * the server's standard error output, which every host keeps in its logs:
 *
 *   {"level":"error","time":"...","event":"request_error","requestId":"...","route":"/kids/[childId]",...}
 *
 * No personal data: the route TEMPLATE is logged (e.g. /kids/[childId]), never the real address
 * (which can hold IDs or a password-reset link) and never headers, cookies, form data, emails,
 * nicknames or answers. Error messages are cut short and anything that looks like an email
 * address, a web or database address, or a long number is replaced. The `digest` is the
 * reference code that the friendly error page shows, so a parent's report can be matched to the
 * log line.
 */

export type LogFields = {
  event: string;
  requestId?: string;
  route?: string;
  method?: string;
  kind?: string;
  digest?: string;
  [key: string]: string | number | boolean | undefined;
};

const MAX_MESSAGE = 300;
/** Fields made by the app or by Next.js itself, never by a visitor: logged as they are. */
const TRUSTED = new Set(["digest", "requestId", "route", "kind", "method", "event"]);

/** Removes anything in a message that could identify a person or reveal a secret. */
export function redact(text: string): string {
  return text
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s'"`]+/gi, "[address]")
    .replace(/[^\s@'"`<>]+@[^\s@'"`<>]+\.[^\s@'"`<>]+/g, "[email]")
    .replace(/\d{6,}/g, "[number]")
    .slice(0, MAX_MESSAGE);
}

/** The error's name, a redacted message and its digest; never the stack or the raw value. */
export function describeError(err: unknown): {
  errorName: string;
  message: string;
  digest?: string;
} {
  const digest =
    typeof err === "object" && err !== null && "digest" in err
      ? String((err as { digest: unknown }).digest)
      : undefined;
  if (err instanceof Error) return { errorName: err.name, message: redact(err.message), digest };
  return { errorName: typeof err, message: redact(String(err)), digest };
}

/** A request id from the host's own header if it sends one, otherwise a new random one. */
export function requestIdFrom(
  headers: Headers | Record<string, string | string[] | undefined> | undefined,
): string {
  const read = (name: string) => {
    if (!headers) return undefined;
    const v = headers instanceof Headers ? headers.get(name) : headers[name];
    return Array.isArray(v) ? v[0] : (v ?? undefined);
  };
  const given = read("x-request-id") ?? read("x-vercel-id");
  return given && /^[A-Za-z0-9:._-]{1,100}$/.test(given) ? given : crypto.randomUUID();
}

/** Formats one log line (pure, so it can be tested). */
export function logLine(level: "error" | "warn" | "info", fields: LogFields, now = new Date()) {
  const clean = Object.fromEntries(
    Object.entries(fields)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, typeof v === "string" && !TRUSTED.has(k) ? redact(v) : v]),
  );
  return JSON.stringify({ level, time: now.toISOString(), ...clean });
}

export function logServerError(err: unknown, fields: LogFields) {
  console.error(logLine("error", { ...fields, ...describeError(err) }));
}

export function logInfo(fields: LogFields) {
  console.log(logLine("info", fields));
}
