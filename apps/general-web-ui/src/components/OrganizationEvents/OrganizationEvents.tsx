import { useRef, useState } from "react";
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
}: {
  name: string;
  events: NonNullable<Entry["event"]>[];
  requestedEventId?: string;
  onDismissRequestedEvent: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>();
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
      <h2 id="organization-events-heading">
        {text.organizationEvents.heading}{" "}
        <span>{text.organizationEvents.count({ count: events.length })}</span>
      </h2>
      {events.length ? (
        <>
          <p className={styles.instructions}>
            {text.organizationEvents.instructions}
          </p>
          <ul>
            {events.map((event) => (
              <li key={event.id} className={styles.event}>
                <EventDate date={event.date} />
                <div className={styles.summary}>
                  <h3>
                    <span className={styles.initial} aria-hidden="true">
                      {Array.from(name)[0]}
                    </span>
                    <ListingName name={event.name} />
                  </h3>
                  <div>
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
                  aria-label={text.organizationEvents.open(event)}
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
        <p>{text.organizationEvents.empty}</p>
      )}
      {selected && (
        <EventModal
          event={selected}
          organizationName={name}
          onBeforeOpen={() => {
            if (!selectedId) {
              requestedRow.current?.scrollIntoView({ block: "start" });
            }
          }}
          onClose={() => {
            const returnTarget = selectedId
              ? opener.current
              : requestedRow.current;
            setSelectedId(undefined);
            if (requestedEventId) onDismissRequestedEvent();
            returnTarget?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
