/**
 * Make our own key pair for notifications on the phone (Stage 47). Run once per environment
 * and put the two lines in that environment's settings (never commit them):
 *   npm run push:keys
 */
import * as webpush from "web-push";

const keys = webpush.generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
