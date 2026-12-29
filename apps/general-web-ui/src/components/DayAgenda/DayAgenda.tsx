import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  addDays,
  automaticReferenceDate,
  calendarDays,
  todayInJapan,
} from "@/calendar";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { ResultCard } from "@/components/SearchResults/ResultCard";
import { ja } from "@/ja";
import type { Entry } from "@/search";
import { groupEvents } from "./days";
import styles from "./DayAgenda.module.css";

const text = ja.agenda;

export function DayAgenda({ results }: { results: Entry[] }) {
  const groups = useMemo(() => groupEvents(results), [results]);
  const [today, setToday] = useState(() => todayInJapan());
  const [selected, setSelected] = useState(() =>
    automaticReferenceDate([...groups.keys()], today),
  );
  const [notice, setNotice] = useState<string>();
  const [dates, setDates] = useState([selected]);
  const [side, setSide] = useState<"left" | "right">();
  const strip = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const batch = useRef(0);
  const target = useRef<string | undefined>(selected);
  const pending = useRef(false);
  const anchor = useRef<
    { day: Element; top: number; button: Element; left: number } | undefined
  >(undefined);

  useLayoutEffect(() => {
    const row = strip.current!;
    const body = list.current!;
    function dock() {
      const boundary = parseFloat(
        getComputedStyle(row).getPropertyValue("--compact-height"),
      );
      body.classList.toggle(
        styles.active,
        row.getBoundingClientRect().top <= boundary + 1,
      );
    }
    function resize() {
      const css = getComputedStyle(row);
      const gap = parseFloat(css.columnGap);
      const capacity = Math.floor(
        (row.clientWidth + gap) /
          (parseFloat(css.getPropertyValue("--min-date")) + gap),
      );
      const count = Math.max(1, capacity - (capacity % 2 === 0 ? 1 : 0));
      if (!batch.current) {
        setDates(([date]) =>
          calendarDays(addDays(date, -count), count * 2 + 1),
        );
      }
      batch.current = count;
      row.style.setProperty(
        "--date-width",
        (row.clientWidth + gap) / count - gap + "px",
      );
      const button = row.querySelector('[aria-pressed="true"]')!;
      center(row, button);
      dock();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(row, { box: "border-box" });
    window.addEventListener("scroll", dock);
    let timer: number;
    function updateToday() {
      const now = new Date();
      const date = todayInJapan(now);
      setToday(date);
      const midnight = Date.parse(addDays(date, 1) + "T00:00:00+09:00");
      window.clearTimeout(timer);
      timer = window.setTimeout(updateToday, midnight - now.getTime());
    }
    timer = window.setTimeout(updateToday, 0);
    document.addEventListener("visibilitychange", updateToday);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", dock);
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateToday);
    };
  }, []);

  function choose(date: string) {
    setNotice(groups.has(date) ? undefined : date);
    if (date === selected) {
      const row = strip.current!;
      center(row, row.children[dates.indexOf(date)]);
      return;
    }
    target.current = date;
    if (!dates.includes(date))
      setDates(
        calendarDays(addDays(date, -batch.current), 2 * batch.current + 1),
      );
    setSelected(date);
  }

  function rememberPosition(day: Element) {
    const button = strip.current!.firstElementChild!;
    anchor.current = {
      day,
      top: day.getBoundingClientRect().top,
      button,
      left: button.getBoundingClientRect().left,
    };
  }

  // Both axes grow together. Keep the same DOM nodes at the same viewport offsets.
  function extend(direction: number) {
    if (pending.current) return;
    const count = batch.current;
    pending.current = true;
    if (direction < 0) {
      if (!anchor.current) rememberPosition(list.current!.firstElementChild!);
      setDates([...calendarDays(addDays(dates[0], -count), count), ...dates]);
    } else {
      setDates([
        ...dates,
        ...calendarDays(addDays(dates[dates.length - 1], 1), count),
      ]);
    }
  }

  const updateTodayButton = useCallback(() => {
    const row = strip.current!;
    const box = row.getBoundingClientRect();
    const day = row.children[dates.indexOf(today)]?.getBoundingClientRect();
    if (!day) setSide(today < dates[0] ? "left" : "right");
    else
      setSide(
        day.right <= box.left
          ? "left"
          : day.left >= box.right
            ? "right"
            : undefined,
      );
  }, [dates, today]);

  useLayoutEffect(() => {
    const row = strip.current!;
    const body = list.current!;
    if (dates.length === 1) return;
    pending.current = false;
    const previous = anchor.current;
    if (previous) {
      body.scrollTop += previous.day.getBoundingClientRect().top - previous.top;
      row.scrollLeft +=
        previous.button.getBoundingClientRect().left - previous.left;
      anchor.current = undefined;
    }
    if (target.current) {
      const index = dates.indexOf(target.current);
      center(row, row.children[index]);
      body.scrollTop +=
        body.children[index].getBoundingClientRect().top -
        body.getBoundingClientRect().top;
      target.current = undefined;
    }
    const frame = requestAnimationFrame(updateTodayButton);
    return () => cancelAnimationFrame(frame);
  }, [dates, selected, updateTodayButton]);

  useLayoutEffect(() => {
    const row = strip.current!;
    center(row, row.querySelector('[aria-pressed="true"]')!);
  }, [selected]);

  function scrollList() {
    if (pending.current || target.current) return;
    const body = list.current!;
    const box = body.getBoundingClientRect();
    const index = Array.from(body.children).findIndex(
      (day) => day.getBoundingClientRect().bottom > box.top + 1,
    );
    if (index < 0) return;
    if (dates[index] !== selected) {
      if (notice) rememberPosition(body.children[index]);
      setSelected(dates[index]);
      setNotice(undefined);
    }
    if (body.scrollTop < box.height / 2) extend(-1);
    else if (
      body.lastElementChild!.getBoundingClientRect().top <
      box.bottom + box.height / 2
    )
      extend(1);
  }
  function scrollStrip() {
    if (pending.current || target.current) return;
    updateTodayButton();
    const row = strip.current!;
    const threshold = row.clientWidth / 2;
    if (row.scrollLeft < threshold) extend(-1);
    else if (row.scrollWidth - row.clientWidth - row.scrollLeft < threshold)
      extend(1);
  }

  return (
    <section className={styles.agenda} data-agenda="" aria-label={text.label}>
      <div className={styles.row}>
        <div
          className={styles.strip}
          role="group"
          aria-label={text.strip}
          ref={strip}
          onScroll={scrollStrip}
        >
          {dates.map((date) => {
            const count = groups.get(date)?.length ?? 0;
            return (
              <button
                type="button"
                key={date}
                aria-pressed={selected === date}
                tabIndex={selected === date ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  e.preventDefault();
                  const next =
                    e.key === "ArrowLeft"
                      ? e.currentTarget.previousElementSibling
                      : e.currentTarget.nextElementSibling;
                  if (next instanceof HTMLButtonElement) next.focus();
                }}
                aria-label={text.choice({ date: ja.dayHeading(date), count })}
                onClick={() => choose(date)}
              >
                <b>
                  <DateTimeText language={ja} usage="monthDay" date={date} />
                </b>
                <DateTimeText language={ja} usage="weekday" date={date} />
                <small>{text.count({ count })}</small>
              </button>
            );
          })}
        </div>
        {side && (
          <button
            className={styles.today}
            style={{ [side]: 0 }}
            type="button"
            aria-label={text.goToday}
            onClick={() => choose(todayInJapan())}
          >
            {side === "left" && "← "}
            {text.today}
            {side === "right" && " →"}
          </button>
        )}
      </div>
      <div
        className={styles.list}
        role="region"
        aria-label={text.list}
        tabIndex={0}
        ref={list}
        onScroll={scrollList}
      >
        {dates.map((date) => {
          const entries = groups.get(date) ?? [];
          return (
            <section key={date} className={styles.day}>
              <h3>
                <DateTimeText language={ja} usage="dayHeading" date={date} />
                <small>{text.count({ count: entries.length })}</small>
              </h3>
              {notice === date && <p>{text.empty}</p>}
              {entries.map((entry) => (
                <ResultCard key={entry.event.id} {...entry} />
              ))}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function center(row: HTMLElement, button: Element) {
  const rect = button.getBoundingClientRect();
  row.scrollLeft +=
    rect.left -
    row.getBoundingClientRect().left +
    (rect.width - row.clientWidth) / 2;
}
