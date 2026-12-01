"use client";

import { useRef } from "react";
import { formatDate } from "@/shared/time";
import { ui } from "@/shared/ui/classes";

type PickerEvent = { id: string; title: string; starts_at: string };

/**
 * The event dropdown on the check-in screen. Choosing an event opens it straight away, so the
 * dropdown can never show one event while the code box below still checks against another.
 * It is still a plain GET form (?event=… in the URL), and the Open button keeps it working
 * without JavaScript.
 */
export function EventPicker({ events, selectedId }: { events: PickerEvent[]; selectedId: string | undefined }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} method="get" className={`p-4 ${ui.card}`}>
      <label htmlFor="event" className="mb-1 block text-sm font-semibold text-ink">
        Event
      </label>
      <div className="flex gap-2">
        <select
          id="event"
          name="event"
          defaultValue={selectedId ?? ""}
          onChange={() => formRef.current?.requestSubmit()}
          className="min-w-0 flex-1 rounded-xl border border-ink/30 bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-accent-500"
        >
          <option value="" disabled>
            Choose an event…
          </option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} — {formatDate(e.starts_at)}
            </option>
          ))}
        </select>
        <button type="submit" className={ui.btnSmall}>
          Open
        </button>
      </div>
    </form>
  );
}
