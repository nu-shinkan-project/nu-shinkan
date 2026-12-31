import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import styles from "./SearchResults.module.css";
import { ja } from "@/ja";
import { Link } from "@tanstack/react-router";
import type { Entry } from "@/search";
export function ResultCard({
  organization,
  event,
  finished,
}: Entry & { finished?: boolean }) {
  return (
    <article className={styles.card} data-finished={finished || undefined}>
      {event && (
        <strong>
          <DateTimeText language={ja} usage="eventCardDate" date={event.date} />
        </strong>
      )}
      <div>
        {event ? (
          <h4>
            {event.name}
            {finished && <span className="sr">{ja.finished}</span>}
          </h4>
        ) : (
          <h3>{organization.name}</h3>
        )}
        {event && (
          <Link
            className={styles.organizationLink}
            to="/organizations/$organizationId"
            params={{ organizationId: organization.id }}
          >
            <span className={styles.organizationInitial} aria-hidden="true">
              {Array.from(organization.name)[0]}
            </span>
            <span>{organization.name}</span>
          </Link>
        )}
        <p>{event?.description ?? organization.description}</p>
        {event ? (
          <div>
            <div className={styles.time}>
              <DateTimeText
                language={ja}
                usage="eventTime"
                start={event.start}
                end={event.end}
              />
            </div>
            <div>{event.place}</div>
          </div>
        ) : (
          organization.tags.map((tag) => (
            <span key={tag}>{ja.tagLabel({ tag })} </span>
          ))
        )}
      </div>
    </article>
  );
}
