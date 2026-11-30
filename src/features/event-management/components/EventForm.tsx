"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { saveEvent, type EventFormState } from "../actions";
import type { EventField, EventFormValues } from "../schema";

const EMPTY: EventFormValues = {
  title: "",
  codePrefix: "",
  description: "",
  venue: "",
  date: "",
  startTime: "",
  endTime: "",
  capacity: "",
  status: "draft",
};

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft", hint: "Hidden from attendees while you get it ready." },
  { value: "published", label: "Published", hint: "Listed for attendees and open for registration." },
  { value: "closed", label: "Closed", hint: "Hidden and no new registrations. Tickets still work at the door." },
] as const;

const inputClass = (error?: string) =>
  `block w-full rounded-lg border bg-white px-3 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-offset-1 ${
    error ? "border-red-600 focus:outline-red-600" : "border-gray-300 focus:outline-blue-600"
  }`;

type FieldShellProps = {
  name: EventField;
  label: string;
  hint?: string;
  error?: string;
  children: (aria: { "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
};

/** Label, hint, the control itself and its error, wired together for screen readers. */
function FieldShell({ name, label, hint, error, children }: FieldShellProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-gray-800">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mb-1 text-sm text-gray-600">
          {hint}
        </p>
      )}
      {children({
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}

type Props = {
  /** null when creating a new event. */
  eventId: string | null;
  initial?: EventFormValues;
  /** Tickets already carry the prefix, so it is shown read-only. */
  prefixLocked?: boolean;
  /** Confirmed + Checked in, shown as a reminder next to capacity. */
  taken?: number;
  cancelHref: string;
};

export function EventForm({ eventId, initial = EMPTY, prefixLocked = false, taken, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState<EventFormState, FormData>(
    saveEvent.bind(null, eventId),
    {},
  );
  const v = state.values ?? initial;
  const err = state.fieldErrors ?? {};
  const creating = eventId === null;

  return (
    // noValidate: show our own clear messages next to each field instead of the browser's pop-ups.
    <form action={formAction} noValidate className="space-y-5">
      {state.message && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
          {state.message}
        </p>
      )}

      <FieldShell name="title" label="Title" error={err.title}>
        {(aria) => (
          <input id="title" name="title" type="text" key={v.title} defaultValue={v.title}
            placeholder="Cebu Dev Meetup 2026" className={inputClass(err.title)} {...aria} />
        )}
      </FieldShell>

      <FieldShell
        name="codePrefix"
        label="Ticket code prefix"
        hint={prefixLocked ? "Locked: tickets were already issued with this prefix." : "2 to 5 letters. Tickets look like CDM-7K3P9Q."}
        error={err.codePrefix}
      >
        {(aria) => (
          <input id="codePrefix" name="codePrefix" type="text" key={v.codePrefix} defaultValue={v.codePrefix}
            readOnly={prefixLocked} maxLength={5} autoCapitalize="characters" autoComplete="off" placeholder="CDM"
            className={`${inputClass(err.codePrefix)} max-w-32 font-mono uppercase read-only:bg-gray-100 read-only:text-gray-600`}
            {...aria} />
        )}
      </FieldShell>

      <FieldShell name="description" label="Description" hint="Optional. A few lines about the event." error={err.description}>
        {(aria) => (
          <textarea id="description" name="description" rows={4} key={v.description} defaultValue={v.description}
            className={inputClass(err.description)} {...aria} />
        )}
      </FieldShell>

      <FieldShell name="venue" label="Venue" error={err.venue}>
        {(aria) => (
          <input id="venue" name="venue" type="text" key={v.venue} defaultValue={v.venue}
            placeholder="Ayala Center Cebu, Function Room 2" className={inputClass(err.venue)} {...aria} />
        )}
      </FieldShell>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold text-gray-800">When (Cebu time)</legend>
        <FieldShell name="date" label="Date" error={err.date}>
          {(aria) => (
            <input id="date" name="date" type="date" key={v.date} defaultValue={v.date}
              className={`${inputClass(err.date)} max-w-52`} {...aria} />
          )}
        </FieldShell>
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <FieldShell name="startTime" label="Start time" error={err.startTime}>
            {(aria) => (
              <input id="startTime" name="startTime" type="time" key={v.startTime} defaultValue={v.startTime}
                className={inputClass(err.startTime)} {...aria} />
            )}
          </FieldShell>
          <FieldShell name="endTime" label="End time" error={err.endTime}>
            {(aria) => (
              <input id="endTime" name="endTime" type="time" key={v.endTime} defaultValue={v.endTime}
                className={inputClass(err.endTime)} {...aria} />
            )}
          </FieldShell>
        </div>
      </fieldset>

      <FieldShell
        name="capacity"
        label="Capacity"
        hint={taken !== undefined && taken > 0 ? `${taken} already registered, so it can't go below ${taken}.` : "How many people can register."}
        error={err.capacity}
      >
        {(aria) => (
          <input id="capacity" name="capacity" type="text" inputMode="numeric" key={v.capacity} defaultValue={v.capacity}
            placeholder="30" className={`${inputClass(err.capacity)} max-w-32`} {...aria} />
        )}
      </FieldShell>

      <fieldset aria-describedby={err.status ? "status-error" : undefined}>
        <legend className="mb-2 text-sm font-semibold text-gray-800">Status</legend>
        <div className="space-y-2" key={v.status}>
          {STATUS_OPTIONS.map((o) => (
            <label key={o.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-300 bg-white p-3 has-checked:border-blue-600 has-checked:bg-blue-50">
              <input type="radio" name="status" value={o.value} defaultChecked={v.status === o.value} className="mt-1 size-4" />
              <span>
                <span className="block font-semibold">{o.label}</span>
                <span className="block text-sm text-gray-600">{o.hint}</span>
              </span>
            </label>
          ))}
        </div>
        {err.status && (
          <p id="status-error" className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
            <span aria-hidden="true">⚠</span>
            {err.status}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Link href={cancelHref} className="rounded-lg px-4 py-3 text-center font-semibold text-gray-700 hover:bg-gray-100">
          Cancel
        </Link>
        <button type="submit" disabled={pending}
          className="rounded-lg bg-blue-600 px-5 py-3 text-base font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:bg-blue-400 sm:ml-auto">
          {pending ? "Saving…" : creating ? "Create event" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
