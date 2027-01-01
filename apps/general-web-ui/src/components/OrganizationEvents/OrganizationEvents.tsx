import { useRef, useState } from "react";
import { FinishedEventsToggle } from "@/components/FinishedEventsToggle/FinishedEventsToggle";
import { useFinishedEvents } from "@/components/FinishedEventsToggle/useFinishedEvents";
import { EventModal } from "@/components/EventModal/EventModal";
import { ListingName } from "@/components/ListingName/ListingName";
import { EventDate } from "@/components/EventDate/EventDate";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { text } from "@/text";
import type { Entry } from "@/search";
import styles from "./OrganizationEvents.module.css";

export function OrganizationEvents({
  name,
  events,
  requestedEventId,
  onDismissRequestedEvent,
  onViewOrganization,
}: {
  name: string;
  events: NonNullable<Entry["event"]>[];
  requestedEventId?: string;
  onDismissRequestedEvent: () => void;
  onViewOrganization?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const [includeFinished, setIncludeFinished] = useState(false);
  const finished = useFinishedEvents(events);
  const visibleEvents = includeFinished
    ? events
    : events.filter(({ id }) => !finished.has(id));
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const requestedRow = useRef<HTMLButtonElement>(null);
  const selected = events.find(
    ({ id }) => id === (selectedId ?? requestedEventId),
  );

  return (
    <section
      className={styles.events}
      aria-labelledby="organization-events-heading"
    >
      <div className={styles.heading}>
        <h2
          id="organization-events-heading"
          ref={heading}
          tabIndex={-1}
          aria-live="polite"
        >
          {text.organizationEvents.heading}{" "}
          <span>
            {text.organizationEvents.count({ count: visibleEvents.length })}
          </span>
        </h2>
        <FinishedEventsToggle
          checked={includeFinished}
          onChange={setIncludeFinished}
        />
      </div>
      {visibleEvents.length ? (
        <>
          <p className={styles.instructions}>
            {text.organizationEvents.instructions}
          </p>
          <ul>
            {visibleEvents.map((event) => (
              <li
                key={event.id}
                className={styles.event}
                data-finished={finished.has(event.id) || undefined}
              >
                <EventDate date={event.date} className={styles.date} />
                <div className={styles.summary}>
                  <h3>
                    <span className={styles.initial} aria-hidden="true">
                      {Array.from(name)[0]}
                    </span>
                    <ListingName name={event.name} />
                  </h3>
                  <div className={styles.time}>
                    <DateTimeText
                      language={text}
                      usage="eventTime"
                      start={event.start}
                      end={event.end}
                    />
                  </div>
                  <div>{event.place || text.unpublished}</div>
                </div>
                <button
                  type="button"
                  ref={event.id === requestedEventId ? requestedRow : undefined}
                  className={styles.open}
                  aria-label={text.organizationEvents.open({
                    ...event,
                    finished: finished.has(event.id),
                  })}
                  aria-haspopup="dialog"
                  onClick={(click) => {
                    opener.current = click.currentTarget;
                    setSelectedId(event.id);
                  }}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>
          {events.length && !includeFinished
            ? text.organizationEvents.noUpcoming
            : text.organizationEvents.empty}
        </p>
      )}
      {selected && (
        <EventModal
          event={selected}
          organizationName={name}
          onViewOrganization={selectedId ? undefined : onViewOrganization}
          onBeforeOpen={() => {
            if (!selectedId) {
              (requestedRow.current ?? heading.current)?.scrollIntoView({
                block: "start",
              });
            }
          }}
          onClose={() => {
            const returnTarget = selectedId
              ? opener.current
              : requestedRow.current;
            setSelectedId(undefined);
            if (requestedEventId) onDismissRequestedEvent();
            if (!onViewOrganization || selectedId) {
              (returnTarget?.isConnected
                ? returnTarget
                : heading.current
              )?.focus({ preventScroll: true });
            }
          }}
        />
      )}
    </section>
  );
}
