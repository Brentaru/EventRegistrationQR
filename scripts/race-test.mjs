// Race test for Level 3 item 13. Fires many truly simultaneous requests at the same database
// functions the app uses (each request is its own HTTP call and its own transaction), and checks
// that only one can win.
//
//   node scripts/race-test.mjs
//
// It creates a throwaway published event ("Race test", prefix RCT, capacity 1), runs the races,
// then deletes everything it made, so the demo data is never touched.
// Reads SUPABASE_URL and SUPABASE_SECRET_KEY from .env.local.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const N = 20; // simultaneous requests per race
let failures = 0;

function tally(results) {
  const counts = {};
  for (const r of [...results].sort()) counts[r] = (counts[r] ?? 0) + 1;
  return counts; // keys in alphabetical order, so results compare reliably
}

function expect(label, actual, wanted) {
  const ok = JSON.stringify(actual) === JSON.stringify(wanted);
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  console.log(`      got ${JSON.stringify(actual)}${ok ? "" : `, wanted ${JSON.stringify(wanted)}`}`);
}

/** Runs `n` calls at the same moment and reports how long they overlapped. */
async function together(n, call) {
  const started = Date.now();
  const results = await Promise.all(Array.from({ length: n }, (_, i) => call(i)));
  return { results, ms: Date.now() - started };
}

async function register(eventId, i, { joinWaitlist = false, email } = {}) {
  const { data, error } = await db.rpc("register_attendee", {
    p_event_id: eventId,
    p_full_name: `Racer ${i + 1}`,
    p_email: email ?? `racer${i + 1}@race-test.example.com`,
    p_mobile: "09170000000",
    p_join_waitlist: joinWaitlist,
  });
  if (error) throw new Error(error.message);
  return data;
}

async function clearRegistrations(eventId) {
  const { error } = await db.from("registrations").delete().eq("event_id", eventId);
  if (error) throw new Error(error.message);
}

const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
const { data: event, error: eventError } = await db
  .from("events")
  .insert({
    code_prefix: "RCT",
    title: "Race test",
    description: "Temporary event made by scripts/race-test.mjs",
    venue: "Test",
    starts_at: tomorrow.toISOString(),
    ends_at: new Date(tomorrow.getTime() + 2 * 3600 * 1000).toISOString(),
    capacity: 1,
    status: "published",
  })
  .select("id")
  .single();
if (eventError) throw new Error(`Could not create the test event: ${eventError.message}`);

try {
  console.log(`Race test event created (capacity 1). ${N} simultaneous requests per race.\n`);

  // 1. Last spot, no waitlist: exactly one gets it, everyone else sees "full".
  let run = await together(N, (i) => register(event.id, i));
  expect(`${N} people register for the last spot at once (${run.ms} ms)`, tally(run.results.map((r) => r.result)), {
    full: N - 1,
    ok: 1,
  });

  // 2. Last spot with "join the waitlist": one confirmed, the rest waitlisted, never two confirmed.
  await clearRegistrations(event.id);
  run = await together(N, (i) => register(event.id, i, { joinWaitlist: true }));
  expect(
    `${N} people register at once, waitlist allowed (${run.ms} ms)`,
    tally(run.results.map((r) => r.result)),
    { ok: 1, waitlisted: N - 1 },
  );
  const { count: confirmed } = await db
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", event.id)
    .in("status", ["confirmed", "checked_in"]);
  expect("Confirmed registrations in the database afterwards", confirmed, 1);

  // 3. Same ticket scanned on many phones at once: one "checked_in", the rest "already".
  const ticket = run.results.find((r) => r.result === "ok").ticket_code;
  const { data: staff } = await db.from("staff_users").select("id").eq("username", "door").single();
  run = await together(N, async () => {
    const { data, error } = await db.rpc("check_in_ticket", {
      p_event_id: event.id,
      p_ticket_code: ticket,
      p_staff_id: staff.id,
      p_event_day_only: false,
    });
    if (error) throw new Error(error.message);
    return data;
  });
  expect(`${N} phones check in ${ticket} at once (${run.ms} ms)`, tally(run.results.map((r) => r.result)), {
    already_checked_in: N - 1,
    checked_in: 1,
  });
  const times = new Set(run.results.map((r) => r.checked_in_at));
  expect("Every phone reports the same first check-in time", times.size, 1);

  // 4. One person double-submits the form: one registration, the rest "duplicate".
  await clearRegistrations(event.id);
  const { error: capError } = await db.from("events").update({ capacity: 50 }).eq("id", event.id);
  if (capError) throw new Error(capError.message);
  run = await together(N, (i) => register(event.id, i, { email: "same.person@race-test.example.com" }));
  expect(`The same email submitted ${N} times at once (${run.ms} ms)`, tally(run.results.map((r) => r.result)), {
    duplicate: N - 1,
    ok: 1,
  });
} finally {
  await db.from("audit_logs").delete().in(
    "registration_id",
    (await db.from("registrations").select("id").eq("event_id", event.id)).data?.map((r) => r.id) ?? [],
  );
  await clearRegistrations(event.id);
  await db.from("events").delete().eq("id", event.id);
  console.log("\nTest event and its registrations deleted.");
}

console.log(failures === 0 ? "\nAll race checks passed." : `\n${failures} race check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
