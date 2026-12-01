import "server-only";
import { z } from "zod";

// Reads and checks server settings once. A missing or malformed value fails fast with a
// clear message instead of a confusing error deep inside a request.
const schema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(20, "SUPABASE_SECRET_KEY is missing"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  CHECKIN_EVENT_DAY_ONLY: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  // Public address of the app, used for the ticket links in emails.
  APP_URL: z.url().default("http://localhost:3000"),
  // Email (optional). Without SMTP_HOST the app works normally and simply skips sending emails.
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(2525),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default("QuickCheck <tickets@quickcheck.test>"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid server settings in .env.local:\n${problems.join("\n")}`);
}

export const env = parsed.data;
