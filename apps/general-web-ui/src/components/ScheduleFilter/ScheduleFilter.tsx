import { FilterPanel } from "@/components/FilterPanel/FilterPanel";
import { FilterChips } from "@/components/SearchPanel/FilterChips";
import { text } from "@/text";
import { useRef, useState } from "react";
import {
  projectTimetable,
  resolveTimeRange,
  timetable,
  type Schedule,
  type TimeRange,
} from "@/schedule";
import { TimeField } from "./TimeField";
import styles from "./ScheduleFilter.module.css";
import chipStyles from "../SearchPanel/SearchChip.module.css";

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
  const [rows, setRows] = useState(() => timeRows(schedule.ranges));
  const nextId = useRef(rows.length);
  // Keep imported ranges separate from added slots, including when they overlap.
  const [projected, setProjected] = useState(() =>
    projectTimetable(schedule.ranges),
  );

  function updateRows(next: RangeRow[], projection?: typeof projected) {
    const ranges = customRanges(next);
    setRows(next);
    setProjected(projection ?? projectTimetable(ranges));
    onChange({ ...schedule, ranges });
  }

  function removeRow(id: number) {
    const remaining = rows.filter((row) => row.id !== id);
    const removedRow = rows.find((row) => row.id === id);
    const removed = removedRow && resolveTimeRange(removedRow);
    const projectedRanges = [...projected.periods, ...projected.custom];
    const sameRange = (a: TimeRange, b: TimeRange) =>
      a.start === b.start && a.end === b.end;

    // When the rows came from the timetable, preserve the distinction between
    // explicit slots and retained ranges even if they overlap.
    const projection =
      removed?.status === "valid" &&
      projectedRanges.length === schedule.ranges.length &&
      projectedRanges.every((range, index) =>
        sameRange(range, schedule.ranges[index]),
      )
        ? {
            periods: projected.periods.filter(
              (range) => !sameRange(range, removed.range),
            ),
            custom: projected.custom.filter(
              (range) => !sameRange(range, removed.range),
            ),
          }
        : undefined;

    updateRows(
      remaining.length
        ? remaining
        : [{ id: nextId.current++, start: "", end: "" }],
      projection,
    );
  }

  function selectPeriod(period: TimeRange) {
    const periods = toggle(projected.periods, period);
    const ranges = [...periods, ...projected.custom];
    const nextRows = timeRows(ranges);
    setProjected({ ...projected, periods });
    setRows(nextRows);
    nextId.current = nextRows.length;
    onChange({ ...schedule, ranges });
  }

  const chips = {
    weekdays: schedule.weekdays.map((day) => ({
      label: labels.weekdaySummary,
      value: labels.weekdays[day],
      remove: () =>
        onChange({ ...schedule, weekdays: toggle(schedule.weekdays, day) }),
    })),
    times: rows.flatMap((row) => {
      const result = resolveTimeRange(row);
      if (result.status !== "valid") return [];
      const { range } = result;
      const slot = periods.find(
        (key) =>
          timetable[key].start === range.start &&
          timetable[key].end === range.end,
      );
      return [
        {
          key: row.id,
          label: labels.timeSummary,
          value: slot ? labels.periods[slot] : text.eventTime(range),
          remove: () => removeRow(row.id),
        },
      ];
    }),
  };

  return (
    <FilterPanel label={labels.expand} summary={<FilterChips rows={chips} />}>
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
          onClick={() => setCustom(!custom)}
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
              onRemove={() => removeRow(row.id)}
            />
          ))}
          <button
            type="button"
            className={styles.add}
            aria-label={labels.addRange}
            onClick={() =>
              setRows([...rows, { id: nextId.current++, start: "", end: "" }])
            }
          >
            {labels.add}
          </button>
        </div>
      ) : (
        <>
          <div
            className={styles.periods}
            role="group"
            aria-label={labels.timetable}
          >
            {periods.map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={projected.periods.includes(timetable[key])}
                onClick={() => selectPeriod(timetable[key])}
              >
                {labels.periods[key]}
              </button>
            ))}
          </div>
          {projected.custom.length > 0 && (
            <div className={styles.retained}>
              <ul aria-label={labels.retainedRanges}>
                {projected.custom.map((range) => (
                  <li className={chipStyles.chip} key={range.start}>
                    {text.eventTime(range)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      <div className={styles.guidance} data-schedule-guidance="">
        {custom && (
          <>
            <p>{labels.rangeGuidance}</p>
            <p>{labels.timeOrderGuidance}</p>
          </>
        )}
        <p>{labels.guidance}</p>
      </div>
    </FilterPanel>
  );
}

function timeRows(ranges: readonly TimeRange[]): RangeRow[] {
  if (!ranges.length) return [{ id: 0, start: "", end: "" }];
  // A blank end represents midnight; native time inputs cannot display 24:00.
  return ranges.map(({ start, end }, id) => ({
    id,
    start,
    end: end === "24:00" ? "" : end,
  }));
}

function TimeRangeInput({
  row,
  onChange,
  onRemove,
}: {
  row: RangeRow;
  onChange: (updated: RangeRow) => void;
  onRemove: () => void;
}) {
  function isAllowed(name: "start" | "end", value: string) {
    return resolveTimeRange({ ...row, [name]: value }).status !== "invalid";
  }

  function changeTime(name: "start" | "end", value: string) {
    onChange({ ...row, [name]: isAllowed(name, value) ? value : "" });
  }

  return (
    <div className={styles.range}>
      <TimeField
        name="start"
        value={row.start}
        isAllowed={(value) => isAllowed("start", value)}
        onChange={(value) => changeTime("start", value)}
      />
      <span aria-hidden="true">{labels.separator}</span>
      <TimeField
        name="end"
        value={row.end}
        isAllowed={(value) => isAllowed("end", value)}
        onChange={(value) => changeTime("end", value)}
      />
      <button type="button" aria-label={labels.removeRange} onClick={onRemove}>
        {labels.remove}
      </button>
    </div>
  );
}
