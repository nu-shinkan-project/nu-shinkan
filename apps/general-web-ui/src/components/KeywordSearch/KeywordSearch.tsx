import { FilterPanel } from "@/components/FilterPanel/FilterPanel";
import { OrganizationFilter } from "@/components/OrganizationFilter/OrganizationFilter";
import { ScheduleFilter } from "@/components/ScheduleFilter/ScheduleFilter";
import styles from "./KeywordSearch.module.css";
import { useState } from "react";
import { ja } from "@/ja";
import { suggestions, type Filters, type Organization } from "@/search";
export function KeywordSearch({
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
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = suggestions(organizations, input);
  const expanded = open && !!input.trim();
  function close() {
    setOpen(false);
    setActive(-1);
  }
  function clear() {
    setResetKey((key) => key + 1);
    setFilters({ keyword: "", tags: [] });
    setInput("");
    close();
  }
  function choose(item: (typeof options)[number]) {
    setFilters({
      ...filters,
      keyword: "",
      ...(item.kind === "tag"
        ? { tags: [...new Set([...filters.tags, item.name])] }
        : { organization: item.organization }),
    });
    setInput("");
    close();
  }
  return (
    <form
      className={styles.panel}
      role="search"
      aria-label={ja.search}
      onSubmit={(e) => {
        e.preventDefault();
        setFilters({ ...filters, keyword: input });
        close();
      }}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <input
            className={styles.keyword}
            role="combobox"
            aria-label={ja.keyword}
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls="options"
            aria-activedescendant={
              expanded && active >= 0 ? "option-" + active : undefined
            }
            placeholder={ja.placeholder[mode]}
            value={input}
            onChange={(e) => {
              const value = e.target.value;
              setInput(value);
              setActive(-1);
              setOpen(true);
              if (!value.trim()) setFilters({ ...filters, keyword: "" });
            }}
            onFocus={() => setOpen(true)}
            onBlur={close}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Escape") close();
              if (e.key === "Enter" && expanded && options[active]) {
                e.preventDefault();
                choose(options[active]);
              }
              if (
                (e.key === "ArrowDown" || e.key === "ArrowUp") &&
                options.length
              ) {
                e.preventDefault();
                setOpen(true);
                const next =
                  e.key === "ArrowDown"
                    ? (active + 1) % options.length
                    : active <= 0
                      ? options.length - 1
                      : active - 1;
                setActive(next);
                document
                  .getElementById("option-" + next)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <div className={styles.popup} hidden={!expanded}>
            <div id="options" role="listbox" aria-label={ja.candidates}>
              {options.map((item, i) => (
                <div key={item.kind + item.name}>
                  {item.kind !== options[i - 1]?.kind && (
                    <strong>
                      {item.kind === "tag" ? ja.tag : ja.organization}
                    </strong>
                  )}
                  <button
                    type="button"
                    role="option"
                    tabIndex={-1}
                    id={"option-" + i}
                    aria-selected={active === i}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(item)}
                  >
                    {item.kind === "tag" ? "# " : ""}
                    {item.name}
                    <small>
                      {item.kind === "tag"
                        ? item.count + "件"
                        : ja.filterOrganization}
                    </small>
                  </button>
                </div>
              ))}
            </div>
            {!options.length && ja.noSuggestions}
          </div>
          <span className="sr" role="status">
            {expanded ? ja.announce(options.length) : ""}
          </span>
        </div>
        <button className={styles.primary} type="submit">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15L22 22" />
          </svg>
          {ja.search}
        </button>
      </div>
      <div className={styles.chips} role="group" aria-label={ja.selected}>
        {filters.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-label={ja.removeTag(tag)}
            onClick={() =>
              setFilters({
                ...filters,
                tags: filters.tags.filter((t) => t !== tag),
              })
            }
          >
            # {tag} ×
          </button>
        ))}
        {filters.organization && (
          <button
            type="button"
            aria-label={ja.removeOrganization(filters.organization.name)}
            onClick={() => setFilters({ ...filters, organization: undefined })}
          >
            {filters.organization.name} ×
          </button>
        )}
        <button type="button" className={styles.clear} onClick={clear}>
          {ja.clear}
        </button>
      </div>
      <FilterPanel
        label={mode === 0 ? ja.schedule.expand : ja.organizationFilter.expand}
      >
        {mode === 0 ? (
          <ScheduleFilter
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
    </form>
  );
}
