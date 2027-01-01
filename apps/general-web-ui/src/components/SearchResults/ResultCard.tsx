import { OrganizationIcon } from "@/components/OrganizationIcon/OrganizationIcon";
import { ListingName } from "@/components/ListingName/ListingName";
import { EventDate } from "@/components/EventDate/EventDate";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import styles from "./SearchResults.module.css";
import { text } from "@/text";
import { Link, useNavigate } from "@tanstack/react-router";
import type { Entry } from "@/search";
export function ResultCard({
  organization,
  event,
  finished,
}: Entry & { finished?: boolean }) {
  const navigate = useNavigate();
  if (!event) return null;

  const openerId = `event-result-${encodeURIComponent(JSON.stringify([organization.id, event.id]))}`;

  return (
    <article className={styles.card} data-finished={finished || undefined}>
      <EventDate date={event.date} className={styles.date} />
      <div className={styles.eventContent}>
        <h4>
          <Link
            id={openerId}
            className={styles.eventLink}
            to="/organizations/$organizationId"
            params={{ organizationId: organization.id }}
            search={{ event: event.id }}
            resetScroll={false}
            onClick={(click) => {
              if (
                click.button !== 0 ||
                click.metaKey ||
                click.ctrlKey ||
                click.shiftKey ||
                click.altKey
              )
                return;
              click.preventDefault();
              void navigate({
                to: "/organizations/$organizationId",
                params: { organizationId: organization.id },
                search: { event: event.id },
                resetScroll: false,
                state: { eventResults: { openerId, scrollY: window.scrollY } },
              });
            }}
          >
            <ListingName name={event.name} />
            {finished && <span className="sr">{text.finished}</span>}
          </Link>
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
