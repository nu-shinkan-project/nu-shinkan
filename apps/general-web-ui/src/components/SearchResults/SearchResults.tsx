import { useEffect, useState } from "react";
import { eventCutoff } from "@/schedule";
import { DayAgenda } from "@/components/DayAgenda/DayAgenda";
import { OrganizationCard } from "@/components/OrganizationCard/OrganizationCard";
import styles from "./SearchResults.module.css";
import { text } from "@/text";
import { matches, type Entry, type Filters } from "@/search";
export function SearchResults({
  mode,
  searchId,
  entries,
  filters,
  onAddTag,
}: {
  mode: number;
  searchId: number;
  entries: Entry[];
  filters: Filters;
  onAddTag: (tag: string) => void;
}) {
  const [includeFinished, setIncludeFinished] = useState(false);
  const [now, setNow] = useState(Date.now);
  const finished = new Set<string>();
  let next = Infinity;
  for (const { event } of entries) {
    if (!event) continue;
    const cutoff = eventCutoff(event);
    if (cutoff <= now) finished.add(event.id);
    else next = Math.min(next, cutoff);
  }

  useEffect(() => {
    if (!Number.isFinite(next)) return;
    const refresh = () => setNow(Date.now());
    // Wake at least daily even when the next event is months away.
    const timer = window.setTimeout(
      refresh,
      Math.min(next - Date.now(), 86400000),
    );
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [next, now]);

  const eligible = includeFinished
    ? entries
    : entries.filter(({ event }) => !event || !finished.has(event.id));
  const results = eligible.filter((entry) => matches(entry, filters));
  return (
    <section>
      <div className={styles.results}>
        <h2 aria-live="polite">
          {text.heading({
            mode,
            count: results.length,
            total: eligible.length,
          })}
        </h2>
        {mode === 0 && (
          <label className={styles.finishedToggle}>
            <input
              type="checkbox"
              checked={includeFinished}
              onChange={(e) => setIncludeFinished(e.target.checked)}
            />
            {text.includeFinished}
          </label>
        )}
      </div>
      {!results.length ? (
        <p role="status">{text.empty}</p>
      ) : mode === 0 ? (
        <DayAgenda
          key={[searchId, includeFinished, results.length].join("-")}
          results={results}
          finished={finished}
        />
      ) : (
        results.map(({ organization }) => (
          <OrganizationCard
            key={organization.id}
            organization={organization}
            selectedTags={filters.tags}
            onAddTag={onAddTag}
          />
        ))
      )}
    </section>
  );
}
