import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { EventModal } from "@/components/EventModal/EventModal";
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
  const [selected, setSelected] = useState<Required<Entry>>();
  const opener = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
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
        <h2 aria-live="polite" ref={heading} tabIndex={-1}>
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
          onOpenEvent={(entry, button) => {
            opener.current = button;
            setSelected(entry);
          }}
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
      {selected && (
        <EventModal
          event={selected.event}
          organizationName={selected.organization.name}
          onClose={() => {
            setSelected(undefined);
            (opener.current?.isConnected
              ? opener.current
              : heading.current
            )?.focus({
              preventScroll: true,
            });
          }}
          onViewOrganization={() => {
            setSelected(undefined);
            void navigate({
              to: "/organizations/$organizationId",
              params: { organizationId: selected.organization.id },
              search: {},
              state: { focusOrganizationHeading: true },
            });
          }}
        />
      )}
    </section>
  );
}
