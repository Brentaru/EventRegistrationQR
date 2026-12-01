import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/shared/env";

// One SMTP connection setup for the whole app. In development and for the review this points at
// a sandbox inbox (Mailtrap), so no real person ever gets a test email. Settings live only in
// .env.local; see .env.example.

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST) return null;
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; cid: string; contentType: string }[];
};

/**
 * Sends one email. Never throws: an email problem must not undo a registration or a promotion,
 * so failures are only logged. Returns whether it was sent.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.info(`[email skipped: SMTP not set up] "${mail.subject}"`);
    return false;
  }
  // Sandbox and small plans limit how many emails go out per second. When the server says
  // "slow down" (a temporary 4xx/5.7.0 rate reply), wait a little and try again.
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await t.sendMail({ from: env.EMAIL_FROM, ...mail });
      console.info(`[email sent] "${mail.subject}"`);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (attempt < MAX_ATTEMPTS && RATE_LIMITED.test(message)) {
        await new Promise((r) => setTimeout(r, 1500 * attempt));
        continue;
      }
      console.error(`[email failed] "${mail.subject}":`, message);
      return false;
    }
  }
  return false;
}

const MAX_ATTEMPTS = 4;
const RATE_LIMITED = /too many|rate limit|try again later|\b4\d\d\b/i;
