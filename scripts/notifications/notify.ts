/**
 * Send the notifications that are due now (Stage 47). Run every 15 minutes by the host's
 * ordinary scheduler, for example a cron line:
 *   every 15 minutes: cd /srv/learners && npm run notify
 * Does nothing when the push keys are not set.
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { runNotifications } from "@/notifications/notify";
import { webPushSender } from "@/notifications/web-push-sender";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const config = parseConfig(process.env);
  if (!config.push) {
    console.log("No push keys set (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY): nothing to send.");
    return;
  }
  const db = createDb(config.databaseUrl);
  try {
    const r = await runNotifications(db, webPushSender(config.push), {
      allowDraftContent: config.allowDraftContent,
      intelligentHome: config.intelligentHome,
    });
    console.log(`Notifications: ${r.due} due, ${r.sent} sent, ${r.gone} phones forgotten.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
