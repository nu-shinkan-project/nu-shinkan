import styles from "./SearchTabs.module.css";
import { text } from "@/text";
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
      aria-label={text.modes}
    >
      {text.tabs.map((label, index) => (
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
