/**
 * Sends one notification with the standard web push protocol (the `web-push` library): the
 * message is encrypted for the phone, signed with our own key pair, and handed to the phone
 * maker's delivery service, which cannot read it. No paid service is involved.
 */
import * as webpush from "web-push";
import type { Payload, Sender, Target } from "./notify";

/** Unsent messages are dropped by the delivery service after this many seconds. */
const TTL_SECONDS = 4 * 3600;

export function webPushSender(keys: {
  publicKey: string;
  privateKey: string;
  subject: string;
}): Sender {
  webpush.setVapidDetails(keys.subject, keys.publicKey, keys.privateKey);
  return async (to: Target, payload: Payload) => {
    try {
      await webpush.sendNotification(
        { endpoint: to.endpoint, keys: { p256dh: to.p256dh, auth: to.auth } },
        JSON.stringify(payload),
        { TTL: TTL_SECONDS },
      );
      return "ok";
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // 404/410: the phone switched notifications off or the address expired.
      return status === 404 || status === 410 ? "gone" : "error";
    }
  };
}
