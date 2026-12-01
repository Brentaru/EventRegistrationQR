import "server-only";
import QRCode from "qrcode";
import { db } from "@/shared/db/supabase";
import { env } from "@/shared/env";
import { ticketPath } from "@/shared/ticket-link";
import { formatDate, formatTimeRange } from "@/shared/time";
import { sendMail } from "./mailer";

// The two emails from Level 3 item 15: the ticket after registering (or a waitlist note), and
// the ticket after a waitlist promotion. Used by the registration and attendees slices.

export type TicketEmailKind = "registered" | "promoted";

type Ticket = {
  ticket_code: string;
  full_name: string;
  email: string;
  status: "confirmed" | "checked_in" | "waitlisted" | "cancelled";
  event: { title: string; venue: string; starts_at: string; ends_at: string };
};

const BRAND = { ink: "#142433", blue: "#11506a", orange: "#b4500e", canvas: "#f4f7f9", line: "#e3e8ec" };

/** Escapes text typed by people (names, titles) before it goes into the HTML email. */
function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:6px 0;color:#5b6b78;font-size:13px;width:84px;vertical-align:top">${label}</td><td style="padding:6px 0;color:${BRAND.ink};font-size:15px">${value}</td></tr>`;
}

function layout(body: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:${BRAND.canvas};font-family:Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.canvas};padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:4px 4px 16px;font-size:22px;font-weight:800;letter-spacing:-0.3px"><span style="color:${BRAND.blue}">Quick</span><span style="color:${BRAND.orange}">Check</span></td></tr>
<tr><td style="background:#ffffff;border:1px solid ${BRAND.line};border-radius:16px;padding:24px">${body}</td></tr>
<tr><td style="padding:16px 4px;color:#5b6b78;font-size:12px;line-height:1.5">You're getting this because this email address was used to register on QuickCheck. Times are Cebu time.</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block;background:#f77b13;color:${BRAND.ink};font-weight:700;font-size:15px;text-decoration:none;padding:12px 20px;border-radius:12px">${label}</a>`;
}

/**
 * Looks up the ticket and sends the right email for its current status. Safe to call from
 * after(): it never throws, and does nothing when the ticket can't be found.
 */
export async function sendTicketEmail(ticketCode: string, kind: TicketEmailKind): Promise<void> {
  try {
    const { data } = await db
      .from("registrations")
      .select("ticket_code, full_name, email, status, event:events(title, venue, starts_at, ends_at)")
      .eq("ticket_code", ticketCode)
      .maybeSingle();
    const t = data as unknown as Ticket | null;
    if (!t || t.status === "cancelled") return;

    const link = new URL(ticketPath(t.ticket_code), env.APP_URL).toString();
    const firstName = esc(t.full_name.split(/\s+/)[0] ?? t.full_name);
    const title = esc(t.event.title);
    const details = `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:16px 0;border-top:1px solid ${BRAND.line};border-bottom:1px solid ${BRAND.line}">
${row("Event", `<strong>${title}</strong>`)}
${row("Date", esc(formatDate(t.event.starts_at)))}
${row("Time", esc(formatTimeRange(t.event.starts_at, t.event.ends_at)))}
${row("Venue", esc(t.event.venue))}
${row("Name", esc(t.full_name))}
</table>`;

    if (t.status === "waitlisted") {
      const { data: position } = await db.rpc("waitlist_position", { p_ticket_code: t.ticket_code });
      const place = typeof position === "number" ? `#${position} in line` : "on the waitlist";
      await sendMail({
        to: t.email,
        subject: `You're on the waitlist: ${t.event.title}`,
        html: layout(`<h1 style="margin:0;font-size:22px;color:${BRAND.ink}">You're on the waitlist, ${firstName}</h1>
<p style="margin:8px 0 0;color:#3d4c58;font-size:15px;line-height:1.5">The event is full right now. You're <strong>${place}</strong>. If a spot opens up, staff move the first person in line up, and we'll email you your ticket.</p>
${details}
<p style="margin:0 0 6px;color:#5b6b78;font-size:13px">Ticket code (not valid at the door yet)</p>
<p style="margin:0 0 20px;font-family:Consolas,Menlo,monospace;font-size:22px;font-weight:700;letter-spacing:2px;color:${BRAND.ink}">${esc(t.ticket_code)}</p>
${button(link, "Check your place in line")}`),
        text: `You're on the waitlist for ${t.event.title} (${place}).\nIf a spot opens up, we'll email you your ticket.\n\nTicket code: ${t.ticket_code}\nCheck your place: ${link}`,
      });
      return;
    }

    const qr = await QRCode.toBuffer(t.ticket_code, { type: "png", errorCorrectionLevel: "M", margin: 2, width: 320 });
    const promoted = kind === "promoted";
    await sendMail({
      to: t.email,
      subject: promoted ? `A spot opened up: your ticket for ${t.event.title}` : `Your ticket: ${t.event.title}`,
      html: layout(`<h1 style="margin:0;font-size:22px;color:${BRAND.ink}">${promoted ? `Good news, ${firstName}: you're in` : `You're registered, ${firstName}`}</h1>
<p style="margin:8px 0 0;color:#3d4c58;font-size:15px;line-height:1.5">${promoted ? "A spot opened up and you're off the waitlist. Your ticket is confirmed." : "Your spot is confirmed. Show this QR code at the door."}</p>
${details}
<div style="text-align:center">
<img src="cid:ticket-qr" width="220" height="220" alt="QR code for ticket ${esc(t.ticket_code)}" style="display:block;margin:0 auto;border:0">
<p style="margin:10px 0 0;color:#5b6b78;font-size:13px">Ticket code</p>
<p style="margin:2px 0 20px;font-family:Consolas,Menlo,monospace;font-size:24px;font-weight:700;letter-spacing:2px;color:${BRAND.ink}">${esc(t.ticket_code)}</p>
${button(link, "Open your ticket")}
</div>
<p style="margin:20px 0 0;color:#5b6b78;font-size:13px;line-height:1.5">If the QR code won't scan, staff can type the ticket code. Can't make it? Open your ticket to cancel, so someone on the waitlist gets your spot.</p>`),
      text: `${promoted ? "A spot opened up: you're in!" : "You're registered."}\n\n${t.event.title}\n${formatDate(t.event.starts_at)}, ${formatTimeRange(t.event.starts_at, t.event.ends_at)} (Cebu time)\n${t.event.venue}\n\nTicket code: ${t.ticket_code}\nYour ticket and QR code: ${link}`,
      attachments: [{ filename: `${t.ticket_code}.png`, content: qr, cid: "ticket-qr", contentType: "image/png" }],
    });
  } catch (err) {
    console.error("Ticket email failed:", err instanceof Error ? err.message : err);
  }
}
