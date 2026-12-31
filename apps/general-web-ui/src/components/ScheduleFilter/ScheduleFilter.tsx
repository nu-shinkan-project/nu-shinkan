import { text } from "@/text";
import { useId, useRef, useState } from "react";
import {
  resolveTimeRange,
  timetable,
  type Schedule,
  type TimeRange,
} from "@/schedule";
import styles from "./ScheduleFilter.module.css";

const labels = text.schedule;
const periods = Object.keys(timetable) as (keyof typeof timetable)[];

function toggle<T>(selected: T[], value: T) {
  return selected.includes(value)
    ? selected.filter((item) => item !== value)
    : [...selected, value];
}

type RangeRow = TimeRange & { id: number };

function customRanges(rows: RangeRow[]) {
  return rows.flatMap((row) => {
    const result = resolveTimeRange(row);
    return result.status === "valid" ? [result.range] : [];
  });
}

export function ScheduleFilter({
  schedule = { weekdays: [], ranges: [] },
  onChange,
}: {
  schedule?: Schedule;
  onChange: (schedule: Schedule) => void;
}) {
  const [custom, setCustom] = useState(false);
  const [selectedPeriods, setSelectedPeriods] = useState(schedule.ranges);
  const [rows, setRows] = useState<RangeRow[]>([{ id: 0, start: "", end: "" }]);
  const nextId = useRef(1);

  function updateRows(next: RangeRow[]) {
    setRows(next);
    onChange({ ...schedule, ranges: customRanges(next) });
  }

  function switchMode() {
    setCustom(!custom);
    onChange({
      ...schedule,
      ranges: custom ? selectedPeriods : customRanges(rows),
    });
  }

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
      <div className={styles.mode}>
        <span className={custom ? undefined : styles.active}>
          {labels.timetable}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={custom}
          aria-label={labels.custom}
          onClick={switchMode}
        />
        <span className={custom ? styles.active : undefined}>
          {labels.custom}
        </span>
      </div>
      {custom ? (
        <div className={styles.ranges}>
          {rows.map((row) => (
            <TimeRangeInput
              key={row.id}
              row={row}
              onChange={(updated) =>
                updateRows(
                  rows.map((item) => (item.id === row.id ? updated : item)),
                )
              }
              onRemove={
                rows.length > 1
                  ? () => updateRows(rows.filter((item) => item.id !== row.id))
                  : undefined
              }
            />
          ))}
          <button
            type="button"
            aria-label={labels.addRange}
            onClick={() =>
              setRows([...rows, { id: nextId.current++, start: "", end: "" }])
            }
          >
            {labels.add}
          </button>
        </div>
      ) : (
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
              onClick={() => {
                const ranges = toggle(selectedPeriods, timetable[key]);
                setSelectedPeriods(ranges);
                onChange({ ...schedule, ranges });
              }}
            >
              {labels.periods[key]}
            </button>
          ))}
        </div>
      )}
      <div className={styles.guidance}>
        {custom && <p>{labels.rangeGuidance}</p>}
        <p>{labels.guidance}</p>
      </div>
    </>
  );
}

function TimeRangeInput({
  row,
  onChange,
  onRemove,
}: {
  row: RangeRow;
  onChange: (updated: RangeRow) => void;
  onRemove?: () => void;
}) {
  const errorId = useId();
  const invalid = resolveTimeRange(row).status === "invalid";

  function field(name: "start" | "end") {
    return (
      <input
        type="time"
        aria-label={labels[name]}
        value={row[name]}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(e) => onChange({ ...row, [name]: e.target.value })}
      />
    );
  }

  return (
    <div className={styles.range}>
      {field("start")}
      <span aria-hidden="true">{labels.separator}</span>
      {field("end")}
      {onRemove && (
        <button
          type="button"
          aria-label={labels.removeRange}
          onClick={onRemove}
        >
          {labels.remove}
        </button>
      )}
      {invalid && (
        <p id={errorId} className={styles.error} role="alert">
          {labels.invalidRange}
        </p>
      )}
    </div>
  );
}
