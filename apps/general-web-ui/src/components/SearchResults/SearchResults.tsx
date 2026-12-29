import { DayAgenda } from "@/components/DayAgenda/DayAgenda";
import { ResultCard } from "./ResultCard";
import styles from "./SearchResults.module.css";
import { ja } from "@/ja";
import type { Entry } from "@/search";
export function SearchResults({
  mode,
  searchId,
  results,
  total,
}: {
  mode: number;
  searchId: number;
  results: Entry[];
  total: number;
}) {
  return (
    <section>
      <div className={styles.results}>
        <h2 aria-live="polite">
          {ja.heading({
            mode,
            count: results.length,
            total,
          })}
        </h2>
      </div>
      {mode === 0 ? (
        <DayAgenda key={searchId} results={results} />
      ) : results.length ? (
        results.map((entry) => (
          <ResultCard key={entry.organization.id} {...entry} />
        ))
      ) : (
        <p>{ja.empty}</p>
      )}
    </section>
  );
}
