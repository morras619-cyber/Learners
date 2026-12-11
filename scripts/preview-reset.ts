/**
 * When may a Vercel build wipe its database and load it fresh? (founder, 11 December 2026)
 *
 * Only on a preview build (VERCEL_ENV "preview"), whose database holds made-up data only, and
 * only when the seed stopped because the import refused to change stored wording ("Import
 * refused"), for example after a curriculum plan was replaced by a newer DBE document. Never on
 * production, and never for any other error (a network failure must not wipe anything).
 */
export function mayResetPreviewDatabase(vercelEnv: string | undefined, seedOutput: string) {
  return vercelEnv === "preview" && seedOutput.includes("Import refused");
}
