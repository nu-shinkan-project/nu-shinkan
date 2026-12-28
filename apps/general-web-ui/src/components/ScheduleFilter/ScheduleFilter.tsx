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
  return (
    <>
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
    </>
  );
}
