/**
 * Checks the configuration without starting the app.
 * Usage: npm run check:config   (reads .env, then the real environment wins)
 */
import { ConfigError, parseConfig } from "../src/lib/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // No .env file: fine, use the real environment only.
}

try {
  const cfg = parseConfig(process.env);
  console.log(`Config OK. env=${cfg.appEnv} allowDraftContent=${cfg.allowDraftContent}`);
} catch (err) {
  if (err instanceof ConfigError) {
    console.error(err.message);
    process.exit(1);
  }
  throw err;
}
