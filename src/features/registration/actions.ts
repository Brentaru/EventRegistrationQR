"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { sendTicketEmail } from "@/shared/email/ticket-emails";
import { db } from "@/shared/db/supabase";
import { ticketPath } from "@/shared/ticket-link";
import { registrationSchema, type RegistrationField } from "./schema";

export type RegisterState = {
  /** Form-level message (duplicate, full, ended, unexpected error). */
  message?: string;
  /** Points the "already registered" message at the ticket lookup page. */
  showLookupLink?: boolean;
  /** The last spot went while they were filling in the form: switch the form to "Join the waitlist". */
  offerWaitlist?: boolean;
  /** One message per field, shown next to that field. */
  fieldErrors?: Partial<Record<RegistrationField, string>>;
  /** What the person typed, so the form keeps it after an error. */
  values?: Partial<Record<RegistrationField, string>>;
};

type RegisterResult =
  | { result: "ok" | "waitlisted"; ticket_code: string }
  | { result: "duplicate" | "full" | "ended" | "not_open" | "event_not_found" };

/**
 * Registers an attendee. Everything is checked here on the server; the disabled button and
 * form messages on screen are only a convenience. Capacity, duplicates and the ticket code are
 * handled inside the database function register_attendee, which locks the event row so two
 * people can't take the last spot at the same time.
 *
 * joinWaitlist=1 means the person chose the waitlist. Without it, a full event saves nothing
 * and the form asks them first, so nobody lands on the waitlist without choosing it.
 */
export async function registerAttendee(
  eventId: string,
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    mobile: String(formData.get("mobile") ?? ""),
  };

  const parsed = registrationSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: RegisterState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as RegistrationField;
      fieldErrors[field] ??= issue.message; // first problem per field
    }
    return { fieldErrors, values };
  }

  const { fullName, email, mobile } = parsed.data;
  const joinWaitlist = formData.get("joinWaitlist") === "1";
  const { data, error } = await db.rpc("register_attendee", {
    p_event_id: eventId,
    p_full_name: fullName,
    p_email: email,
    p_mobile: mobile,
    p_join_waitlist: joinWaitlist,
  });

  if (error) {
    console.error("register_attendee failed:", error.message);
    return { message: "Something went wrong saving your registration. Please try again.", values };
  }

  const outcome = data as RegisterResult;
  switch (outcome.result) {
    case "ok":
    case "waitlisted": {
      // The email goes out after the response, so registering never waits for the mail server.
      const code = outcome.ticket_code;
      after(() => sendTicketEmail(code, "registered"));
      // redirect() ends the action here; the person lands on their ticket (or waitlist place).
      redirect(ticketPath(code));
    }
    case "duplicate":
      return {
        message: "This email is already registered for this event.",
        showLookupLink: true,
        fieldErrors: { email: "Already registered for this event." },
        values,
      };
    case "full":
      return {
        message: "Sorry, this event just filled up. You can join the waitlist instead.",
        offerWaitlist: true,
        values,
      };
    case "ended":
      return { message: "This event has ended, so registration is closed.", values };
    case "not_open":
    case "event_not_found":
      return { message: "This event isn't open for registration.", values };
  }
}
