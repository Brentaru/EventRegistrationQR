// Uploads the demo event covers in supabase/seed-images to the "event-images" bucket and links
// them to the seed events. Run after seed.sql:  node scripts/upload-seed-images.mjs
// Reads SUPABASE_URL and SUPABASE_SECRET_KEY from .env.local.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const COVERS = {
  cdm: "a1000000-0000-4000-8000-000000000001",
  uxn: "a1000000-0000-4000-8000-000000000002",
  rsj: "a1000000-0000-4000-8000-000000000003",
  pyc: "a1000000-0000-4000-8000-000000000004",
};

for (const [file, eventId] of Object.entries(COVERS)) {
  const path = `${eventId}/${randomUUID()}.webp`;
  const bytes = readFileSync(`supabase/seed-images/${file}.webp`);
  const up = await db.storage.from("event-images").upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (up.error) throw new Error(`${file}: ${up.error.message}`);
  const { data: old } = await db.from("events").select("image_path").eq("id", eventId).single();
  const upd = await db.from("events").update({ image_path: path }).eq("id", eventId);
  if (upd.error) throw new Error(`${file}: ${upd.error.message}`);
  if (old?.image_path) await db.storage.from("event-images").remove([old.image_path]);
  console.log(`${file} -> ${path}`);
}
