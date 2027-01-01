import { OrganizationIcon } from "@/components/OrganizationIcon/OrganizationIcon";
import { ListingName } from "@/components/ListingName/ListingName";
import { EventDate } from "@/components/EventDate/EventDate";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import styles from "./SearchResults.module.css";
import { text } from "@/text";
import { Link } from "@tanstack/react-router";
import type { Entry } from "@/search";
export function ResultCard({
  organization,
  event,
  finished,
  onOpenEvent,
}: Required<Entry> & {
  finished?: boolean;
  onOpenEvent: (entry: Required<Entry>, opener: HTMLButtonElement) => void;
}) {
  return (
    <article className={styles.card} data-finished={finished || undefined}>
      <EventDate date={event.date} className={styles.date} />
      <div className={styles.eventContent}>
        <h4>
          <button
            type="button"
            className={styles.eventButton}
            aria-haspopup="dialog"
            onClick={(click) =>
              onOpenEvent({ organization, event }, click.currentTarget)
            }
          >
            <ListingName name={event.name} />
            {finished && <span className="sr">{text.finished}</span>}
          </button>
        </h4>
        <div className={styles.organizer}>
          <OrganizationIcon
            name={organization.name}
            className={styles.organizationInitial}
          />
          <ListingName name={organization.name}>
            <Link
              className={styles.organizationLink}
              to="/organizations/$organizationId"
              params={{ organizationId: organization.id }}
            >
              {organization.name}
            </Link>
          </ListingName>
        </div>
        <p>{event.description}</p>
        <div>
          <div className={styles.time}>
            <DateTimeText
              language={text}
              usage="eventTime"
              start={event.start}
              end={event.end}
            />
          </div>
          <div>{event.place}</div>
        </div>
      </div>
    </article>
  );
}
