import { text } from "@/text";
import styles from "./FinishedEventsToggle.module.css";

export function FinishedEventsToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={styles.finishedToggle}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {text.includeFinished}
    </label>
  );
}
