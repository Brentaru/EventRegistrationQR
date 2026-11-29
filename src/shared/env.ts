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
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid server settings in .env.local:\n${problems.join("\n")}`);
}

export const env = parsed.data;
