import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import styles from "./SearchResults.module.css";
import { ja } from "@/ja";
import type { Entry } from "@/search";
export function SearchResults({
  mode,
  results,
  total,
}: {
  mode: number;
  results: Entry[];
  total: number;
}) {
  return (
    <section>
      <div className={styles.results}>
        <h2 aria-live="polite">
          {ja.heading({
            mode,
            count: results.length,
            total,
          })}
        </h2>
      </div>
      {!results.length && <p>{ja.empty}</p>}
      {results.map(({ organization, event }) => (
        <article className={styles.card} key={event?.id ?? organization.id}>
          {event && (
            <strong>
              <DateTimeText
                language={ja}
                usage="eventCardDate"
                date={event.date}
              />
            </strong>
          )}
          <div>
            <h3>{event?.name ?? organization.name}</h3>
            {event && <b>{organization.name}</b>}
            <p>{event?.description ?? organization.description}</p>
            {event ? (
              <div>
                <div>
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
      ))}
    </section>
  );
}
