import { notFound } from "next/navigation";
import { requireOrganizer } from "@/features/staff-auth/session";
import { getEditableEvent } from "../queries";
import { EventForm } from "./EventForm";
import { ui } from "@/shared/ui/classes";

/** The "New event" screen. requireOrganizer() is the real access check for this page. */
export async function NewEventEditor() {
  await requireOrganizer();
  return (
    <>
      <h1 className={`mb-2 ${ui.pageTitle}`}>New event</h1>
      <p className="mb-6 text-ink/70">
        Start it as a Draft if you&apos;re not ready. Attendees only see Published events.
      </p>
      <div className={`p-5 sm:p-7 ${ui.card}`}>
        <EventForm eventId={null} cancelHref="/staff/events" />
      </div>
    </>
  );
}

/** The "Edit event" screen. requireOrganizer() is the real access check for this page. */
export async function EditEventEditor({ id }: { id: string }) {
  await requireOrganizer();
  const event = await getEditableEvent(id);
  if (!event) notFound();

  return (
    <>
      <h1 className={`mb-2 ${ui.pageTitle}`}>Edit event</h1>
      <p className="mb-6 text-ink/70">{event.title}</p>
      <div className={`p-5 sm:p-7 ${ui.card}`}>
        <EventForm
          eventId={event.id}
          initial={event.values}
          prefixLocked={event.hasRegistrations}
          taken={event.taken}
          currentImageUrl={event.imageUrl}
          cancelHref={`/staff/events/${event.id}`}
        />
      </div>
    </>
  );
}
