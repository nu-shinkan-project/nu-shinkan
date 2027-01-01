import { ListingName } from "@/components/ListingName/ListingName";
import { EventDate } from "@/components/EventDate/EventDate";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { text } from "@/text";
import type { Entry } from "@/search";
import styles from "./OrganizationEvents.module.css";

export function OrganizationEvents({
  name,
  events,
}: {
  name: string;
  events: NonNullable<Entry["event"]>[];
}) {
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
            </li>
          ))}
        </ul>
      ) : (
        <p>{text.organizationEvents.empty}</p>
      )}
    </section>
  );
}
