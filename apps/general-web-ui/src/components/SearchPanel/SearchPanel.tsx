import { FilterPanel } from "@/components/FilterPanel/FilterPanel";
import { OrganizationFilter } from "@/components/OrganizationFilter/OrganizationFilter";
import { ScheduleFilter } from "@/components/ScheduleFilter/ScheduleFilter";
import { KeywordSearch } from "@/components/KeywordSearch/KeywordSearch";
import { useState } from "react";
import { timetable, type Schedule } from "@/schedule";
import { text } from "@/text";
import type { Filters, Organization } from "@/search";
import styles from "./SearchPanel.module.css";
import chipStyles from "./SearchChip.module.css";

export function SearchPanel({
  mode,
  organizations,
  filters,
  setFilters,
}: {
  mode: number;
  organizations: Organization[];
  filters: Filters;
  setFilters: (filters: Filters) => void;
}) {
  const [resetKey, setResetKey] = useState(0);
  const conditions =
    mode === 0
      ? scheduleConditions(filters.schedule)
      : organizationConditions(filters);
  const activeConditions = conditions.flatMap(([label, value]) =>
    value ? [text.filterSummary.condition({ label, value })] : [],
  );

  function clearPanel() {
    setResetKey((key) => key + 1);
    const { keyword, tags, organization } = filters;
    setFilters({ keyword, tags, organization });
  }

  return (
    <div className={styles.panel} role="search" aria-label={text.search}>
      <KeywordSearch
        mode={mode}
        organizations={organizations}
        filters={filters}
        setFilters={setFilters}
      />
      <FilterPanel
        onClear={clearPanel}
        summary={
          activeConditions.length > 0 && (
            <ul
              className={styles.summary}
              aria-label={text.filterSummary.activeConditions}
            >
              {activeConditions.map((condition) => (
                <li className={chipStyles.chip} key={condition}>
                  {condition}
                </li>
              ))}
            </ul>
          )
        }
        label={
          mode === 0 ? text.schedule.expand : text.organizationFilter.expand
        }
      >
        {mode === 0 ? (
          <ScheduleFilter
            key={resetKey}
            schedule={filters.schedule}
            onChange={(schedule) => setFilters({ ...filters, schedule })}
          />
        ) : (
          <OrganizationFilter
            key={resetKey}
            filters={filters}
            onChange={setFilters}
          />
        )}
      </FilterPanel>
    </div>
  );
}

function organizationConditions(filters: Filters) {
  const labels = text.organizationFilter;
  return [
    [labels.category, filters.category],
    [labels.affiliation, filters.affiliation],
    [labels.frequencySummary, filters.frequencies?.join("、")],
    [
      labels.cost,
      filters.maxAnnualCost === undefined
        ? undefined
        : filters.maxAnnualCost === 0
          ? labels.free
          : labels.limit({ amount: filters.maxAnnualCost }),
    ],
  ] as const;
}

function scheduleConditions(schedule?: Schedule) {
  const labels = text.schedule;
  const periodKeys = Object.keys(timetable) as (keyof typeof timetable)[];
  return [
    [
      labels.weekdaySummary,
      schedule?.weekdays.map((day) => labels.weekdays[day]).join("、"),
    ],
    [
      labels.timeSummary,
      schedule?.ranges
        .map((range) => {
          const period = periodKeys.find((key) => timetable[key] === range);
          return period ? labels.periods[period] : text.eventTime(range);
        })
        .join("、"),
    ],
  ] as const;
}
