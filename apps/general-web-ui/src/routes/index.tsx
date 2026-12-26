import { HeroBanner } from "@/components/HeroBanner/HeroBanner";
import { SearchTabs } from "@/components/SearchTabs/SearchTabs";
import { KeywordSearch } from "@/components/KeywordSearch/KeywordSearch";
import { SearchResults } from "@/components/SearchResults/SearchResults";
import styles from "@/MainPage.module.css";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
  return (
    <main className={styles.page}>
      <HeroBanner />
      {listings ? (
        <>
          <SearchTabs mode={mode} onChange={setMode} />
          <Search listings={listings} key={mode} mode={mode} />
        </>
      ) : (
        <p>{ja.unavailable}</p>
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
  const entries: Entry[] = mode
    ? organizations.map((organization) => ({ organization }))
    : events;
  const results = entries.filter((entry) => matches(entry, filters));
  return (
    <>
      <KeywordSearch
        mode={mode}
        organizations={organizations}
        filters={filters}
        setFilters={setFilters}
      />
      <SearchResults results={results} total={entries.length} mode={mode} />
    </>
  );
}
