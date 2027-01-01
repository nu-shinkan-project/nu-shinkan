import { useState } from "react";
import { FinishedEventsToggle } from "@/components/FinishedEventsToggle/FinishedEventsToggle";
import { useFinishedEvents } from "@/components/FinishedEventsToggle/useFinishedEvents";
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
  const finished = useFinishedEvents(
    entries.flatMap(({ event }) => (event ? [event] : [])),
  );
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
          <FinishedEventsToggle
            checked={includeFinished}
            onChange={setIncludeFinished}
          />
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
