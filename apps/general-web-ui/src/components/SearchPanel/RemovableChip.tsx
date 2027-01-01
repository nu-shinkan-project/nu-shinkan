import type { MouseEventHandler } from "react";
import styles from "./SearchChip.module.css";

export function RemovableChip({
  value,
  label,
  onRemove,
}: {
  value: string;
  label: string;
  onRemove: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <button
      type="button"
      className={`${styles.chip} ${styles.removable}`}
      aria-label={label}
      onClick={onRemove}
    >
      <span>{value}</span>
      <span className={styles.removeMark} aria-hidden="true">
        ×
      </span>
    </button>
  );
}
