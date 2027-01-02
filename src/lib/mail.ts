/**
 * Sending email. Every email the app sends is built from one of the templates in
 * `mail-templates.ts` (plain text plus simple HTML) and goes through `sendMail` here, from the
 * sender address in the configuration (MAIL_FROM).
 *
 * Locally all mail goes to Mailpit (http://localhost:8025); in tests it is kept in memory. No
 * real email provider has been chosen yet (cost decision for the founder): any provider that
 * offers ordinary SMTP works by setting SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { getConfig } from "./config";
import type { EmailContent } from "./mail-templates";

export type Mail = EmailContent & { to: string };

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
  await transporter.sendMail({
    from: cfg.smtp.from,
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
}
