import { Suspense } from "react";
import { EventList, EventListSkeleton } from "@/features/events/components/EventList";
import { CheckIcon, QrIcon, TicketIcon } from "@/shared/ui/icons";

const STEPS = [
  { icon: TicketIcon, title: "Register", text: "Name, email and mobile. About a minute." },
  { icon: QrIcon, title: "Get your QR ticket", text: "It opens right away. Save the link." },
  { icon: CheckIcon, title: "Walk right in", text: "Staff scan it at the door. Done." },
];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-6">
      <section className="relative -mx-4 overflow-hidden bg-brand-700 px-5 pb-7 pt-9 text-white sm:mx-0 sm:mt-6 sm:rounded-3xl sm:px-8">
        {/* Soft QR-dot texture, purely decorative */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-60 w-60 rounded-3xl opacity-[0.12] [background-image:radial-gradient(currentColor_2px,transparent_2.5px)] [background-size:14px_14px]"
        />
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-300">Events in Cebu</p>
        <h1 className="mt-2 max-w-md text-3xl font-bold leading-tight sm:text-4xl">
          Register in a minute. <span className="text-accent-400">Check in</span> in seconds.
        </h1>
        <p className="mt-3 max-w-md text-brand-100">
          Pick an event, get your QR ticket, and show it at the door. Free to join.
        </p>
        <ol className="relative mt-7 grid gap-2.5 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex items-start gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-ink">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </p>
                <p className="text-xs text-brand-100">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8">
        {/* Spots left change with every registration, so events are read fresh on each request. */}
        <Suspense fallback={<EventListSkeleton />}>
          <EventList />
        </Suspense>
      </div>
    </main>
  );
}
