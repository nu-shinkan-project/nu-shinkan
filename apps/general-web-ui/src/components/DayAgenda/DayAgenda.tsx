import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  addDays,
  automaticReferenceDate,
  calendarDays,
  todayInJapan,
} from "@/calendar";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { ResultCard } from "@/components/SearchResults/ResultCard";
import { text } from "@/text";
import type { Entry } from "@/search";
import { YearLabels } from "./YearLabels";
import { groupEvents } from "./days";
import styles from "./DayAgenda.module.css";

const agendaText = text.agenda;

export function DayAgenda({
  results,
  finished,
  onOpenEvent,
}: {
  results: Entry[];
  finished: ReadonlySet<string>;
  onOpenEvent: (entry: Required<Entry>, opener: HTMLButtonElement) => void;
}) {
  const groups = useMemo(() => groupEvents(results), [results]);
  const [today, setToday] = useState(() => todayInJapan());
  const eventDates = useMemo(() => [...groups.keys()].sort(), [groups]);
  const first = eventDates[0] < today ? eventDates[0] : today;
  const last =
    eventDates[eventDates.length - 1] > today
      ? eventDates[eventDates.length - 1]
      : today;
  const range = useCallback(
    (start: string, count: number) =>
      calendarDays(start, count).filter(
        (date) => date >= first && date <= last,
      ),
    [first, last],
  );
  const [selected, setSelected] = useState(() =>
    automaticReferenceDate(eventDates, today),
  );
  // Earlier days are reachable from the strip without pushing the first result
  // down the page. Selecting one extends the page back to that date.
  const [start, setStart] = useState(selected);
  const [notice, setNotice] = useState<string>();
  const visibleEventDates = eventDates.filter((date) => date >= start);
  const [dates, setDates] = useState([selected]);
  const reachedEnd = dates.at(-1) === last;
  const [side, setSide] = useState<"left" | "right">();
  const strip = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const batch = useRef(0);
  const selection = useRef<"click" | "shortcut" | "scroll" | undefined>(
    undefined,
  );
  const previousDate = eventDates.findLast((date) => date < selected);
  const selectedButton = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const programmaticY = useRef<number | undefined>(undefined);
  const anchor = useRef<{ button: Element; left: number } | undefined>(
    undefined,
  );

  useLayoutEffect(() => {
    const row = strip.current!;
    const bar = row.parentElement!;
    function resize() {
      const css = getComputedStyle(row);
      const gap = parseFloat(css.columnGap);
      const capacity = Math.floor(
        (row.clientWidth + gap) /
          (parseFloat(css.getPropertyValue("--min-date")) + gap),
      );
      const count = Math.max(1, capacity);
      if (!batch.current) {
        setDates(([date]) => range(addDays(date, -count), count * 2 + 1));
      }
      batch.current = count;
      const stride = (row.clientWidth + gap) / count;
      row.style.setProperty("--date-width", stride - gap + "px");
      row.style.setProperty(
        "--trailing-space",
        Math.floor((count - 1) / 2) * stride + "px",
      );
      list.current!.style.setProperty(
        "--strip-height",
        bar.offsetHeight + "px",
      );
      alignDate(row, selectedButton.current!);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(bar);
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
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateToday);
    };
  }, [range]);

  function goToday() {
    const date = todayInJapan();
    setToday(date);
    choose(date, "shortcut");
  }

  function choose(date: string, source: "click" | "shortcut" = "click") {
    setNotice(groups.has(date) ? undefined : date);
    if (date === selected && date === start) {
      const button = selectedButton.current!;
      alignDate(strip.current!, button);
      if (source === "shortcut") button.focus({ preventScroll: true });
      return;
    }
    setStart(date);
    if (!dates.includes(date))
      setDates(range(addDays(date, -batch.current), 2 * batch.current + 1));
    selection.current = source;
    setSelected(date);
  }

  const extend = useCallback(
    (direction: number) => {
      if (pending.current) return;
      if (direction < 0 ? dates[0] <= first : dates[dates.length - 1] >= last)
        return;
      const count = batch.current;
      pending.current = true;
      if (direction < 0) {
        const button = strip.current!.firstElementChild!;
        anchor.current = { button, left: button.getBoundingClientRect().left };
        setDates([...range(addDays(dates[0], -count), count), ...dates]);
      } else {
        setDates([
          ...dates,
          ...range(addDays(dates[dates.length - 1], 1), count),
        ]);
      }
    },
    [dates, first, last, range],
  );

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
    pending.current = false;
    const previous = anchor.current;
    if (!previous && row.scrollLeft === 0 && !selection.current) {
      alignDate(row, selectedButton.current!);
    }
    if (previous) {
      row.scrollLeft +=
        previous.button.getBoundingClientRect().left - previous.left;
      anchor.current = undefined;
    }
    const frame = requestAnimationFrame(updateTodayButton);
    return () => cancelAnimationFrame(frame);
  }, [dates, updateTodayButton]);

  useLayoutEffect(() => {
    const row = strip.current!;
    const source = selection.current;
    selection.current = undefined;
    if (source !== "scroll") alignDate(row, selectedButton.current!);
    if (source === "shortcut")
      selectedButton.current!.focus({ preventScroll: true });

    const bar = row.parentElement!;
    if (!source || !isPinned(bar)) return;
    const body = list.current!;
    const targetDate = eventDates.find((date) => date >= selected);
    const target =
      body.querySelector<HTMLElement>("[data-empty-selection]") ??
      (targetDate
        ? body.querySelector<HTMLElement>(`[data-day="${targetDate}"]`)
        : null) ??
      body.lastElementChild ??
      body;
    const before = window.scrollY;
    window.scrollBy(
      0,
      target.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
    );
    // Keep the strip's zero-count date selected after scrolling to the next event.
    if (window.scrollY !== before) programmaticY.current = window.scrollY;
  }, [selected, start, eventDates]);

  useLayoutEffect(() => {
    const row = strip.current!;
    const bar = row.parentElement!;
    const body = list.current!;
    const compact = parseFloat(
      getComputedStyle(row).getPropertyValue("--compact-height"),
    );
    function scrollPage() {
      const previousTarget = programmaticY.current;
      programmaticY.current = undefined;
      if (previousTarget === window.scrollY) return;
      // A direct return via the logo keeps the selected date at the start.
      if (window.scrollY <= 0) {
        setStart(selected);
        return;
      }
      const edge = compact + bar.offsetHeight + 1;
      for (const day of body.querySelectorAll("[data-day]")) {
        if (day.getBoundingClientRect().bottom <= edge) continue;
        const date = day.getAttribute("data-day")!;
        if (date !== selected) {
          setSelected(date);
          setNotice(undefined);
          if (!dates.includes(date)) {
            const count = batch.current;
            anchor.current = undefined;
            setDates(range(addDays(date, -count), 2 * count + 1));
            return;
          }
        }
        break;
      }
      if (body.getBoundingClientRect().bottom < window.innerHeight * 2)
        extend(1);
    }
    window.addEventListener("scroll", scrollPage, { passive: true });
    return () => window.removeEventListener("scroll", scrollPage);
  }, [selected, dates, extend, range]);

  function scrollStrip() {
    if (pending.current || selection.current) return;
    updateTodayButton();
    const row = strip.current!;
    const firstButton = row.firstElementChild!.getBoundingClientRect();
    const stride =
      firstButton.width + parseFloat(getComputedStyle(row).columnGap);
    const index = Math.round(row.scrollLeft / stride);
    const date = dates[Math.max(0, Math.min(index, dates.length - 1))];
    if (date !== selected) {
      selection.current = "scroll";
      setNotice(undefined);
      if (date < start || !isPinned(row.parentElement!)) setStart(date);
      setSelected(date);
    }
    const threshold = row.clientWidth / 2;
    if (row.scrollLeft < threshold) extend(-1);
    else if (row.scrollWidth - row.clientWidth - row.scrollLeft < threshold)
      extend(1);
  }

  return (
    <section data-agenda="" aria-label={agendaText.label}>
      <div className={styles.row}>
        <div
          className={styles.strip}
          role="group"
          aria-label={agendaText.strip}
          ref={strip}
          onScroll={scrollStrip}
        >
          {dates.map((date) => {
            const count = groups.get(date)?.length ?? 0;
            return (
              <button
                type="button"
                key={date}
                ref={selected === date ? selectedButton : null}
                data-past={date < today || undefined}
                aria-current={date === today ? "date" : undefined}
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
                aria-label={agendaText.choice({
                  date: text.dayHeading(date),
                  count,
                })}
                onClick={() => choose(date)}
              >
                <b>
                  <DateTimeText language={text} usage="monthDay" date={date} />
                </b>
                <span>
                  <DateTimeText language={text} usage="weekday" date={date} />
                </span>
                <small>{agendaText.count({ count })}</small>
              </button>
            );
          })}
          {reachedEnd && <EndMessage />}
        </div>
        <YearLabels strip={strip} first={first} last={last} dates={dates} />
        {side !== "left" &&
          selected <= today &&
          previousDate &&
          previousDate < addDays(selected, -5) && (
            <button
              className={styles.today}
              data-left=""
              type="button"
              onClick={() => choose(previousDate, "shortcut")}
            >
              ← {agendaText.previous}
            </button>
          )}
        {side && (
          <button
            className={styles.today}
            data-left={side === "left" ? "" : undefined}
            type="button"
            aria-label={agendaText.goToday}
            onClick={goToday}
          >
            {side === "left" && "← "}
            {agendaText.today}
            {side === "right" && " →"}
          </button>
        )}
      </div>
      <div
        className={styles.list}
        role="region"
        aria-label={agendaText.list}
        ref={list}
      >
        {notice === selected && (
          <p data-empty-selection="" role="status">
            {agendaText.empty}
          </p>
        )}
        {visibleEventDates.map((date) => {
          const entries = groups.get(date) ?? [];
          return (
            <section key={date} data-day={date} className={styles.day}>
              <h3 className="sr">
                <DateTimeText language={text} usage="dayHeading" date={date} />
                <small>{agendaText.count({ count: entries.length })}</small>
              </h3>
              {entries.map((entry) => (
                <ResultCard
                  finished={finished.has(entry.event.id)}
                  onOpenEvent={onOpenEvent}
                  key={entry.event.id}
                  {...entry}
                />
              ))}
              {reachedEnd && date === eventDates.at(-1) && <EndMessage />}
            </section>
          );
        })}
        {reachedEnd && !visibleEventDates.length && <EndMessage />}
      </div>
    </section>
  );
}

function EndMessage() {
  return (
    <p className={styles.end}>
      {agendaText.end.map((part) => (
        <span key={part}>{part}</span>
      ))}
    </p>
  );
}

function isPinned(bar: HTMLElement) {
  return (
    bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1
  );
}

function alignDate(row: HTMLElement, button: Element) {
  row.scrollLeft +=
    button.getBoundingClientRect().left - row.getBoundingClientRect().left;
}
