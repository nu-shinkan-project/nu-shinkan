import { HeroBanner } from "@/components/HeroBanner/HeroBanner";
import { SearchTabs } from "@/components/SearchTabs/SearchTabs";
import { SearchPanel } from "@/components/SearchPanel/SearchPanel";
import { SearchResults } from "@/components/SearchResults/SearchResults";
import styles from "@/MainPage.module.css";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ja } from "@/ja";
import { matches, type Entry, type Filters } from "@/search";
import { loadListings, type Listings } from "@/data/listings";

export const Route = createFileRoute("/")({
  component: MainPage,
  loader: loadListings,
});

const empty: Filters = { keyword: "", tags: [] };

function MainPage() {
  const listings = Route.useLoaderData();
  const [mode, setMode] = useState(0);
  const activeTab = useRef<HTMLButtonElement>(null);

  function returnToSearch() {
    window.scrollTo({ top: 0 });
    activeTab.current?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.page}>
      <HeroBanner onReturn={returnToSearch} />
      <main>
        {listings ? (
          <>
            <SearchTabs activeTab={activeTab} mode={mode} onChange={setMode} />
            <Search listings={listings} key={mode} mode={mode} />
          </>
        ) : (
          <p>{ja.unavailable}</p>
        )}
      </main>
    </div>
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
  const results = entries.filter((entry) => matches(entry, filters));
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
        results={results}
        total={entries.length}
        mode={mode}
      />
    </>
  );
}
