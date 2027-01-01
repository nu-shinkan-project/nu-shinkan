import { FilterPanel } from "@/components/FilterPanel/FilterPanel";
import { OrganizationFilter } from "@/components/OrganizationFilter/OrganizationFilter";
import { ScheduleFilter } from "@/components/ScheduleFilter/ScheduleFilter";
import { KeywordSearch } from "@/components/KeywordSearch/KeywordSearch";
import { useState } from "react";
import { FilterChips } from "./FilterChips";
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
  const [customCost, setCustomCost] = useState(false);
  function clearPanel() {
    setResetKey((key) => key + 1);
    setCustomCost(false);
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
      {mode === 0 ? (
        <ScheduleFilter
          onClear={clearPanel}
          schedule={filters.schedule}
          onChange={(schedule) => setFilters({ ...filters, schedule })}
        />
      ) : (
        <FilterPanel
          onClear={clearPanel}
          label={text.organizationFilter.expand}
          summary={
            <FilterChips
              rows={organizationChips(filters, setFilters, () =>
                setCustomCost(false),
              )}
            />
          }
        >
          <OrganizationFilter
            key={resetKey}
            filters={filters}
            custom={customCost}
            setCustom={setCustomCost}
            onChange={setFilters}
          />
        </FilterPanel>
      )}
    </div>
  );
}

function organizationChips(
  filters: Filters,
  setFilters: (filters: Filters) => void,
  clearCustomCost: () => void,
) {
  const labels = text.organizationFilter;
  const { category, affiliation, frequencies, maxAnnualCost } = filters;

  return {
    classification: [
      ...(category
        ? [
            {
              label: labels.category,
              value: category,
              remove: () => setFilters({ ...filters, category: undefined }),
            },
          ]
        : []),
      ...(affiliation
        ? [
            {
              label: labels.affiliation,
              value: affiliation,
              remove: () => setFilters({ ...filters, affiliation: undefined }),
            },
          ]
        : []),
    ],
    frequency: (frequencies ?? []).map((value) => ({
      label: labels.frequencySummary,
      value,
      remove: () =>
        setFilters({
          ...filters,
          frequencies: frequencies?.filter((frequency) => frequency !== value),
        }),
    })),
    cost:
      maxAnnualCost === undefined
        ? []
        : [
            {
              label: labels.cost,
              value:
                maxAnnualCost === 0
                  ? labels.free
                  : labels.limit({ amount: maxAnnualCost }),
              remove: () => {
                clearCustomCost();
                setFilters({ ...filters, maxAnnualCost: undefined });
              },
            },
          ],
  };
}
