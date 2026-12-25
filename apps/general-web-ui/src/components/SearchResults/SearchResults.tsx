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
      {results.map(({ group, event }) => (
        <article className={styles.card} key={event?.id ?? group.id}>
          {event && <strong>{event.date}</strong>}
          <div>
            <h3>{event?.name ?? group.name}</h3>
            {event && <b>{group.name}</b>}
            <p>{event?.description ?? group.description}</p>
            {event ? (
              <div>
                <div>{event.time}</div>
                <div>{event.place}</div>
              </div>
            ) : (
              group.tags.map((tag) => <span key={tag}># {tag} </span>)
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
