import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FilterChevron } from "@/components/FilterChevron/FilterChevron";
import { text } from "@/text";
import styles from "./FilterPanel.module.css";

export function FilterPanel({
  label,
  onClear,
  children,
  summary,
}: {
  label: string;
  onClear: () => void;
  children: ReactNode;
  summary?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const initialY = window.scrollY;
    function onScroll() {
      const content = panel.current;
      if (!content || window.scrollY - initialY < window.innerHeight * 0.65)
        return;
      // Keep the controls available until the results come into view.
      if (content.getBoundingClientRect().bottom > window.innerHeight * 0.8)
        return;
      if (content.contains(document.activeElement))
        trigger.current?.focus({ preventScroll: true });
      setOpen(false);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <div className={styles.filter}>
      <div className={styles.header}>
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {label}
          <span aria-hidden="true">
            <FilterChevron />
          </span>
        </button>
        <button type="button" className={styles.clear} onClick={onClear}>
          {text.clear}
        </button>
      </div>
      {!open && summary}
      <div id={id} ref={panel} hidden={!open} className={styles.panel}>
        {children}
      </div>
    </div>
  );
}
