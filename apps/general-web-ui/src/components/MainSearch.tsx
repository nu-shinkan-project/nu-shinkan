import { SearchTabs } from "@/components/SearchTabs/SearchTabs";
import { SearchPanel } from "@/components/SearchPanel/SearchPanel";
import { SearchResults } from "@/components/SearchResults/SearchResults";
import { useState } from "react";
import { text } from "@/text";
import type { Entry, Filters } from "@/search";
import type { Listings } from "@/data/listings";

const empty: Filters = { keyword: "", tags: [] };

export function MainSearch({ listings }: { listings: Listings | null }) {
  const [mode, setMode] = useState(0);
  return (
    <main>
      {listings ? (
        <>
          <SearchTabs mode={mode} onChange={setMode} />
          <Search listings={listings} key={mode} mode={mode} />
        </>
      ) : (
        <p>{text.unavailable}</p>
      )}
    </main>
  );
}

function Search({
  mode,
  listings: { events, organizations },
}: {
  mode: number;
  listings: Listings;
}) {
  const [filters, setFilters] = useState(empty);
  const [searchId, setSearchId] = useState(0);
  const entries: Entry[] = mode
    ? organizations.map((organization) => ({ organization }))
    : events;
  return (
    <>
      <SearchPanel
        mode={mode}
        organizations={organizations}
        filters={filters}
        setFilters={(next) => {
          setFilters(next);
          setSearchId((id) => id + 1);
        }}
      />
      <SearchResults
        searchId={searchId}
        entries={entries}
        filters={filters}
        mode={mode}
        onAddTag={(tag) =>
          setFilters((current) =>
            current.tags.includes(tag)
              ? current
              : { ...current, tags: [...current.tags, tag] },
          )
        }
      />
    </>
  );
}
