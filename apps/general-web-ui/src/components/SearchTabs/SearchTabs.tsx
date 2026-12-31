import type { Ref } from "react";
import styles from "./SearchTabs.module.css";
import { ja } from "@/ja";
export function SearchTabs({
  activeTab,
  mode,
  onChange,
}: {
  activeTab: Ref<HTMLButtonElement>;
  mode: number;
  onChange: (mode: number) => void;
}) {
  return (
    <div className={styles.tabs} role="group" aria-label={ja.modes}>
      {ja.tabs.map((label, index) => (
        <button
          type="button"
          key={label}
          ref={index === mode ? activeTab : undefined}
          aria-pressed={index === mode}
          onClick={() => onChange(index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
