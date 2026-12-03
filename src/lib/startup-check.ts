import { ConfigError, getConfig } from "./config";

/** Node.js-only startup check: exits the process if the configuration is unsafe. */
export function runStartupCheck() {
  try {
    const cfg = getConfig();
    console.info(`[config] env=${cfg.appEnv} allowDraftContent=${cfg.allowDraftContent}`);
  } catch (err) {
    if (err instanceof ConfigError) {
      console.error(`\n${err.message}\n`);
      process.exit(1);
    }
    throw err;
  }
}
