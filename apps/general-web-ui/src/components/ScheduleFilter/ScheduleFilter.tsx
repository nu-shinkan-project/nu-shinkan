import { useEffect, useId, useRef, useState } from "react";
import { ja } from "@/ja";
import { timetable, type Schedule } from "@/schedule";
import styles from "./ScheduleFilter.module.css";

const labels = ja.schedule;
const periods = Object.keys(timetable) as (keyof typeof timetable)[];

function toggle<T>(selected: T[], value: T) {
  return selected.includes(value)
    ? selected.filter((item) => item !== value)
    : [...selected, value];
}

export function ScheduleFilter({
  schedule = { weekdays: [], ranges: [] },
  onChange,
}: {
  schedule?: Schedule;
  onChange: (schedule: Schedule) => void;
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
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {labels.expand}
      </button>
      <div id={id} ref={panel} hidden={!open} className={styles.panel}>
        <div
          className={styles.weekdays}
          role="group"
          aria-label={labels.weekdaysLabel}
        >
          {labels.weekdays.map((label, day) => (
            <button
              type="button"
              key={label}
              aria-pressed={schedule.weekdays.includes(day)}
              onClick={() =>
                onChange({
                  ...schedule,
                  weekdays: toggle(schedule.weekdays, day),
                })
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className={styles.periods}
          role="group"
          aria-label={labels.timetable}
        >
          {periods.map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={schedule.ranges.includes(timetable[key])}
              onClick={() =>
                onChange({
                  ...schedule,
                  ranges: toggle(schedule.ranges, timetable[key]),
                })
              }
            >
              {labels.periods[key]}
            </button>
          ))}
        </div>
        <p>{labels.guidance}</p>
      </div>
    </div>
  );
}
