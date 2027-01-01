import chipStyles from "@/components/SearchPanel/SearchChip.module.css";
import styles from "./KeywordSearch.module.css";
import { useState } from "react";
import { text } from "@/text";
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
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = suggestions(organizations, input);
  const expanded = open && !!input.trim();
  function close() {
    setOpen(false);
    setActive(-1);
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
            aria-label={text.keyword}
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls="options"
            aria-activedescendant={
              expanded && active >= 0 ? "option-" + active : undefined
            }
            placeholder={text.placeholder[mode]}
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
            <div id="options" role="listbox" aria-label={text.candidates}>
              {options.map((item, i) => (
                <div key={item.kind + item.name}>
                  {item.kind !== options[i - 1]?.kind && (
                    <strong>
                      {item.kind === "tag" ? text.tag : text.organization}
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
                    {item.kind === "tag"
                      ? text.tagLabel({ tag: item.name })
                      : item.name}
                    <small>
                      {item.kind === "tag"
                        ? text.tagCount({ count: item.count })
                        : text.filterOrganization}
                    </small>
                  </button>
                </div>
              ))}
            </div>
            {!options.length && text.noSuggestions}
          </div>
          <span className="sr" role="status">
            {expanded ? text.announce({ count: options.length }) : ""}
          </span>
        </div>
        <button
          className={styles.primary}
          type="submit"
          aria-label={text.search}
        >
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
          <span>{text.search}</span>
        </button>
      </div>
      <div className={styles.chips} role="group" aria-label={text.selected}>
        {filters.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`${chipStyles.chip} ${chipStyles.removable}`}
            aria-label={text.removeTag({ name: tag })}
            onClick={() =>
              setFilters({
                ...filters,
                tags: filters.tags.filter((t) => t !== tag),
              })
            }
          >
            <span>{text.tagLabel({ tag })}</span>
            <span className={chipStyles.removeMark} aria-hidden="true">
              ×
            </span>
          </button>
        ))}
        {filters.organization && (
          <button
            type="button"
            className={`${chipStyles.chip} ${chipStyles.removable}`}
            aria-label={text.removeOrganization({
              name: filters.organization.name,
            })}
            onClick={() => setFilters({ ...filters, organization: undefined })}
          >
            <span>{filters.organization.name}</span>
            <span className={chipStyles.removeMark} aria-hidden="true">
              ×
            </span>
          </button>
        )}
      </div>
    </form>
  );
}
