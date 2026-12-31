import { FilterPanel } from "@/components/FilterPanel/FilterPanel";
import { OrganizationFilter } from "@/components/OrganizationFilter/OrganizationFilter";
import { ScheduleFilter } from "@/components/ScheduleFilter/ScheduleFilter";
import { KeywordSearch } from "@/components/KeywordSearch/KeywordSearch";
import { useState } from "react";
import { text } from "@/text";
import type { Filters, Organization } from "@/search";
import styles from "./SearchPanel.module.css";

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
