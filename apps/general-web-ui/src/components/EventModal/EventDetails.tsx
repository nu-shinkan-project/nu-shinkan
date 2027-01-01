import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import type { Entry } from "@/search";
import { text } from "@/text";
import styles from "./EventModal.module.css";

export function EventDetails({
  event,
  organizationName,
  titleId,
  onClose,
  onViewOrganization,
}: {
  event: NonNullable<Entry["event"]>;
  organizationName: string;
  titleId: string;
  onClose: () => void;
  onViewOrganization?: () => void;
}) {
  const labels = text.eventDetails;

  return (
    <article className={styles.content}>
      <header>
        <p>{labels.heading({ organizationName })}</p>
        <h2 id={titleId}>{event.name}</h2>
        <button type="button" aria-label={labels.closeLabel} onClick={onClose}>
          {labels.close}
        </button>
      </header>
      <p className={styles.description}>
        {event.description || labels.noDescription}
      </p>
      <dl>
        <div>
          <dt>{labels.date}</dt>
          <dd>
            {event.end && event.endDate && event.endDate !== event.date ? (
              <DateTimeText
                language={text}
                usage="eventDates"
                date={event.date}
                endDate={event.endDate}
              />
            ) : (
              <DateTimeText
                language={text}
                usage="dayHeading"
                date={event.date}
              />
            )}
          </dd>
        </div>
        <div>
          <dt>{labels.time}</dt>
          <dd>
            <DateTimeText
              language={text}
              usage="eventTime"
              start={event.start}
              end={event.end}
            />
          </dd>
        </div>
        <div>
          <dt>{labels.place}</dt>
          <dd>{event.place || text.unpublished}</dd>
        </div>
      </dl>
      <section className={styles.participation}>
        <h3>{labels.participation}</h3>
        <p>{labels.registration({ requirement: text.unpublished })}</p>
      </section>
      {onViewOrganization && (
        <button
          type="button"
          className={styles.viewOrganization}
          onClick={onViewOrganization}
        >
          {labels.viewOrganization}
        </button>
      )}
    </article>
  );
}
