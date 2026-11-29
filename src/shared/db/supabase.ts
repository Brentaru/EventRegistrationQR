import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/shared/env";

// The only Supabase client in the app. It uses the secret key, so it must never reach the
// browser: "server-only" makes the build fail if a Client Component imports this file.
// The database itself also blocks the public key (RLS on, no policies), so this server is
// the single gate where every rule is checked.
export const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
