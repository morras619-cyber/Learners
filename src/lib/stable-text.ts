/**
 * A value as text, always the same text for the same value. PostgreSQL keeps JSON with its keys in
 * another order, so JSON.stringify of a stored picture is not that of the same picture made now.
 */
export const stableText = (value: unknown): string =>
  JSON.stringify(value ?? null, (_, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v,
  );
