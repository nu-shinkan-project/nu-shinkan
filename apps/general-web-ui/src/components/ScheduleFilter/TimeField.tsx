import { useLayoutEffect, useId, useRef, useState } from "react";
import { FilterChevron } from "@/components/FilterChevron/FilterChevron";
import { text } from "@/text";
import styles from "./ScheduleFilter.module.css";

const labels = text.schedule;
const numbers = (length: number) =>
  Array.from({ length }, (_, value) => String(value).padStart(2, "0"));
const hours = numbers(24);
const minutes = numbers(60);

export function TimeField({
  name,
  value,
  onChange,
  isAllowed,
}: {
  name: "start" | "end";
  value: string;
  onChange: (value: string) => void;
  isAllowed: (value: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const pickerLabel = labels.pickTime({ label: labels[name] });

  function closePicker() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      className={styles.timeField}
      data-end={name === "end" || undefined}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          closePicker();
        }
      }}
    >
      <div className={styles.timeControl}>
        <input
          type="time"
          aria-label={labels[name]}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          ref={trigger}
          className={styles.pickerTrigger}
          type="button"
          aria-label={pickerLabel}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen(!open)}
        >
          <FilterChevron />
        </button>
      </div>
      {open && (
        <TimePicker
          id={id}
          label={pickerLabel}
          value={value}
          isAllowed={isAllowed}
          onSelect={onChange}
        />
      )}
    </div>
  );
}

function TimePicker({
  id,
  label,
  value,
  isAllowed,
  onSelect,
}: {
  id: string;
  label: string;
  value: string;
  isAllowed: (value: string) => boolean;
  onSelect: (value: string) => void;
}) {
  const [initialHour, initialMinute] = (value || "00:00").split(":");
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);
  const draft = useRef({ hour: initialHour, minute: initialMinute });
  const timer = useRef<number | undefined>(undefined);
  const invalid = !isAllowed(`${hour}:${minute}`);

  useLayoutEffect(() => () => window.clearTimeout(timer.current), []);

  function select(part: "hour" | "minute", next: string, immediate: boolean) {
    draft.current[part] = next;
    if (part === "hour") setHour(next);
    else setMinute(next);
    window.clearTimeout(timer.current);
    const commit = () =>
      onSelect(`${draft.current.hour}:${draft.current.minute}`);
    if (immediate) commit();
    else timer.current = window.setTimeout(commit, 140);
  }

  return (
    <div
      id={id}
      className={styles.picker}
      role="group"
      aria-label={label}
      data-invalid={invalid || undefined}
    >
      <TimeWheel
        label={labels.hour}
        options={hours}
        initialValue={initialHour}
        onSelect={(next, immediate) => select("hour", next, immediate)}
      />
      <TimeWheel
        label={labels.minute}
        options={minutes}
        initialValue={initialMinute}
        onSelect={(next, immediate) => select("minute", next, immediate)}
      />
      <p className={invalid ? styles.invalidTime : "sr"} role="status">
        {invalid ? labels.unavailableTime : ""}
      </p>
    </div>
  );
}

const cycles = 5;
const middleCycle = Math.floor(cycles / 2);

function TimeWheel({
  label,
  options,
  initialValue,
  onSelect,
}: {
  label: string;
  options: readonly string[];
  initialValue: string;
  onSelect: (value: string, immediate: boolean) => void;
}) {
  const id = useId();
  const wheel = useRef<HTMLDivElement>(null);
  const count = options.length;
  const [initialPosition] = useState(
    () => middleCycle * count + options.indexOf(initialValue),
  );
  const position = useRef(initialPosition);
  const [center, setCenter] = useState(initialPosition);

  useLayoutEffect(() => {
    const row = wheel.current;
    const item = row?.firstElementChild;
    if (row && item)
      row.scrollTop = initialPosition * item.getBoundingClientRect().height;
  }, [initialPosition]);

  function move(next: number, immediate: boolean) {
    const row = wheel.current;
    const item = row?.firstElementChild;
    if (!row || !item) return;

    const valueIndex = ((next % count) + count) % count;
    // Identical copies let us recenter before reaching either physical edge.
    const target =
      next < count || next >= (cycles - 1) * count
        ? middleCycle * count + valueIndex
        : next;
    const previous = position.current;
    position.current = target;
    setCenter(target);

    if (target !== next || immediate)
      row.scrollTop = target * item.getBoundingClientRect().height;
    if (previous % count !== valueIndex || immediate)
      onSelect(options[valueIndex], immediate);
  }

  return (
    <div className={styles.wheelColumn}>
      <span>{label}</span>
      <div className={styles.wheelViewport}>
        <div
          ref={wheel}
          className={styles.wheel}
          role="listbox"
          aria-label={label}
          aria-activedescendant={`${id}-${center}`}
          tabIndex={0}
          onScroll={(event) => {
            const row = event.currentTarget;
            const item = row.firstElementChild;
            if (item)
              move(
                Math.round(row.scrollTop / item.getBoundingClientRect().height),
                false,
              );
          }}
          onKeyDown={(event) => {
            const current = position.current;
            const cycleStart = Math.floor(current / count) * count;
            const next = {
              ArrowUp: current - 1,
              ArrowDown: current + 1,
              Home: cycleStart,
              End: cycleStart + count - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            move(next, true);
          }}
        >
          {Array.from({ length: count * cycles }, (_, index) => (
            <div
              key={index}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === center}
              aria-posinset={(index % count) + 1}
              aria-setsize={count}
              onMouseDown={(event) => {
                event.preventDefault();
                wheel.current?.focus({ preventScroll: true });
              }}
              onClick={() => move(index, true)}
            >
              {options[index % count]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
