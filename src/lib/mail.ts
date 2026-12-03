/**
 * Sending email. Locally all mail goes to Mailpit (http://localhost:8025); in tests it is kept
 * in memory. No real email provider has been chosen yet (cost decision for the founder).
 */
import nodemailer, { type Transporter } from "nodemailer";
import { getConfig } from "./config";

export type Mail = { to: string; subject: string; text: string };

/** Emails "sent" while MAIL_TRANSPORT=memory (tests only). */
export const memoryOutbox: Mail[] = [];

let transporter: Transporter | undefined;

export async function sendMail(mail: Mail): Promise<void> {
  const cfg = getConfig();
  if (cfg.mailTransport === "memory") {
    memoryOutbox.push(mail);
    return;
  }
  transporter ??= nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined,
  });
  await transporter.sendMail({ from: cfg.smtp.from, ...mail });
}
