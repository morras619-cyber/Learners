/**
 * The text of every email the app sends to parents. Each template gives a plain-text version
 * (read by every mail program) and a simple HTML version: no pictures, no outside fonts, no
 * tracking pixels or tracked links. Any link in an email is the first web address in its text,
 * on its own line.
 *
 * Emails go only to parents (children have no email address).
 */

export type EmailContent = { subject: string; text: string; html: string };

type Block = { kind: "p"; text: string } | { kind: "button"; label: string; url: string };

const BRAND = "#105b56"; // brand teal (docs/design/visual-direction.md)

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Builds the plain-text and HTML versions of one email from the same blocks. */
export function renderEmail(subject: string, heading: string, blocks: Block[]): EmailContent {
  const text = [
    heading,
    "",
    ...blocks.flatMap((b) => (b.kind === "p" ? [b.text, ""] : [`${b.label}:`, b.url, ""])),
    "-- ",
    "Wraggies - Nou verstaan ek!",
    "CAPS practice for Grades 1-7",
  ].join("\n");

  const body = blocks
    .map((b) =>
      b.kind === "p"
        ? `<p style="margin:0 0 16px;font-size:16px;line-height:1.5">${escapeHtml(b.text)}</p>`
        : `<p style="margin:0 0 16px"><a href="${escapeHtml(b.url)}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:12px 20px;border-radius:12px">${escapeHtml(b.label)}</a></p>` +
          `<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#52525b">If the button does not work, copy this address into your browser:<br>${escapeHtml(b.url)}</p>`,
    )
    .join("");
  const html =
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>` +
    `<body style="margin:0;padding:24px;background:#fff7e6;font-family:'Nunito Sans',Arial,sans-serif;color:#18181b">` +
    `<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px">` +
    `<h1 style="margin:0 0 16px;font-size:22px;color:${BRAND}">${escapeHtml(heading)}</h1>` +
    body +
    `<p style="margin:24px 0 0;font-size:13px;color:#71717a">Wraggies - <span lang="af">Nou verstaan ek!</span><br>CAPS practice for Grades 1-7</p>` +
    `</div></body></html>`;
  return { subject, text, html };
}

export function verificationEmail(url: string): EmailContent {
  return renderEmail("Confirm your email for Wraggies", "Welcome to Wraggies", [
    { kind: "p", text: "Please confirm your email address. The link works for 1 hour." },
    { kind: "button", label: "Confirm my email", url },
    { kind: "p", text: "If you did not sign up, you can ignore this email." },
  ]);
}

export function existingAccountEmail(): EmailContent {
  return renderEmail(
    "Someone tried to create a Wraggies account with your email",
    "You already have an account",
    [
      {
        kind: "p",
        text: "Someone (maybe you) tried to create a new Wraggies account with this email address.",
      },
      {
        kind: "p",
        text: "You already have an account, so nothing was changed. You can log in as usual.",
      },
      { kind: "p", text: 'Forgot your password? Use "Forgot password?" on the log-in page.' },
      { kind: "p", text: "If this was not you, you can ignore this email." },
    ],
  );
}

export function passwordResetEmail(url: string, validMinutes: number): EmailContent {
  return renderEmail("Reset your Wraggies password", "Reset your password", [
    {
      kind: "p",
      text: `Someone (we hope you) asked to reset the password for this Wraggies account. The link works once, for ${validMinutes} minutes.`,
    },
    { kind: "button", label: "Choose a new password", url },
    {
      kind: "p",
      text: "If you did not ask for this, you can ignore this email: your password stays the same.",
    },
  ]);
}

export function passwordChangedEmail(appUrl: string): EmailContent {
  return renderEmail("Your Wraggies password was changed", "Your password was changed", [
    {
      kind: "p",
      text: "The password for this Wraggies account was just changed with a reset link. You have been logged out everywhere; log in with your new password.",
    },
    {
      kind: "p",
      text: `If this was not you, reset your password again straight away at ${appUrl}/forgot-password and contact us.`,
    },
  ]);
}
