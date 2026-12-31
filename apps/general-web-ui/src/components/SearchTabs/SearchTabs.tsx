import styles from "./SearchTabs.module.css";
import { ja } from "@/ja";
export function SearchTabs({
  mode,
  onChange,
}: {
  mode: number;
  onChange: (mode: number) => void;
}) {
  return (
    <div
      className={styles.tabs}
      id="search-tabs"
      role="group"
      aria-label={ja.modes}
    >
      {ja.tabs.map((label, index) => (
        <button
          type="button"
          key={label}
          aria-pressed={index === mode}
          onClick={() => onChange(index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
