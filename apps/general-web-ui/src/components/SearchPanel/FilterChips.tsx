import { text } from "@/text";
import styles from "./SearchPanel.module.css";
import { RemovableChip } from "./RemovableChip";

type Chip = {
  key?: string | number;
  label: string;
  value: string;
  remove: () => void;
};

export function FilterChips({ rows }: { rows: Record<string, Chip[]> }) {
  const visibleRows = Object.entries(rows).filter(([, row]) => row.length);
  if (!visibleRows.length) return null;

  return (
    <ul
      className={styles.summary}
      aria-label={text.filterSummary.activeConditions}
    >
      {visibleRows.map(([group, row]) => (
        <li className={styles.chipRow} key={group}>
          {row.map(({ label, value, remove, key }) => (
            <RemovableChip
              key={key ?? `${label}:${value}`}
              value={value}
              label={text.filterSummary.remove({ label, value })}
              onRemove={(click) => {
                const button = click.currentTarget;
                const summary = button.closest("ul");
                const buttons = Array.from(
                  summary?.querySelectorAll("button") ?? [],
                );
                const position = buttons.indexOf(button);
                const next =
                  buttons[position + 1] ??
                  buttons[position - 1] ??
                  summary?.parentElement?.querySelector<HTMLButtonElement>(
                    "button[aria-expanded]",
                  );
                next?.focus({ preventScroll: true });
                remove();
              }}
            />
          ))}
        </li>
      ))}
    </ul>
  );
}
