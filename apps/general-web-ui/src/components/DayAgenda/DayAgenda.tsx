import {
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  const [todaySide, setTodaySide] = useState<"left" | "right">();
  const [selectedSide, setSelectedSide] = useState<"left" | "right">();
  const strip = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const batch = useRef(0);
  const selection = useRef<"click" | "shortcut" | undefined>(undefined);
  const previousDate = eventDates.findLast((date) => date < selected);
  const selectedButton = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const programmaticY = useRef<number | undefined>(undefined);
  const initialDate = useRef(selected);
  const needsInitialPosition = useRef(true);
  const anchor = useRef<{ button: Element; left: number } | undefined>(
    undefined,
  );

  const updateStripIndicators = useCallback(() => {
    const row = strip.current!;
    const viewport = row.getBoundingClientRect();
    const sideOf = (date: string) => {
      const button = row.children[dates.indexOf(date)]?.getBoundingClientRect();
      if (!button) return date < dates[0] ? "left" : "right";
      if (button.left < viewport.left - 1) return "left";
      if (button.right > viewport.right + 1) return "right";
      return undefined;
    };
    setTodaySide(sideOf(today));
    setSelectedSide(sideOf(selected));
  }, [dates, selected, today]);

  const updateAfterResize = useEffectEvent(() => updateStripIndicators());

  useLayoutEffect(() => {
    const row = strip.current!;
    const bar = row.parentElement!;
    function resize() {
      const css = getComputedStyle(row);
      const gap = parseFloat(css.columnGap);
      // Reserve space for the neighboring tiles at the initial position.
      const peek = parseFloat(css.getPropertyValue("--date-peek"));
      const leadingSpace = first < initialDate.current ? peek + gap : 0;
      const available = row.clientWidth - peek - leadingSpace;
      const minWidth = window.matchMedia("(max-width: 680px)").matches
        ? 48
        : 72;
      const count = Math.max(1, Math.floor(available / (minWidth + gap)));
      if (!batch.current) {
        setDates(([date]) => range(addDays(date, -count), count * 3));
      }
      batch.current = count;
      const stride = available / count;
      row.style.setProperty("--date-width", stride - gap + "px");
      row.style.setProperty(
        "--trailing-space",
        Math.floor((count - 1) / 2) * stride + "px",
      );
      list.current!.style.setProperty(
        "--strip-height",
        bar.offsetHeight + "px",
      );
      updateAfterResize();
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
  }, [first, range]);

  function goToday() {
    const date = todayInJapan();
    setToday(date);
    choose(date, "shortcut");
  }

  function choose(date: string, source: "click" | "shortcut" = "click") {
    setNotice(groups.has(date) ? undefined : date);
    if (date === selected && date === start) {
      const button = selectedButton.current!;
      if (source === "shortcut") {
        revealDate(strip.current!, button);
        button.focus({ preventScroll: true });
      }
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

  useLayoutEffect(() => {
    const row = strip.current!;
    pending.current = false;
    const previous = anchor.current;
    if (previous) {
      row.scrollLeft +=
        previous.button.getBoundingClientRect().left - previous.left;
      anchor.current = undefined;
    }
    if (needsInitialPosition.current && batch.current && dates.length > 1) {
      needsInitialPosition.current = false;
      revealDate(row, selectedButton.current!, true);
    }
    const frame = requestAnimationFrame(updateStripIndicators);
    return () => cancelAnimationFrame(frame);
  }, [dates, updateStripIndicators]);

  useLayoutEffect(() => {
    const row = strip.current!;
    const source = selection.current;
    selection.current = undefined;
    if (source === "shortcut") {
      revealDate(row, selectedButton.current!);
      selectedButton.current!.focus({ preventScroll: true });
    }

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
    updateStripIndicators();
    const row = strip.current!;
    if (row.scrollLeft < row.clientWidth / 2) extend(-1);
    else if (row.scrollWidth - row.scrollLeft < row.clientWidth * 2) extend(1);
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
                  if (next instanceof HTMLButtonElement) {
                    revealDate(strip.current!, next);
                    next.focus({ preventScroll: true });
                  }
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
        {todaySide !== "left" &&
          selected <= today &&
          previousDate &&
          previousDate < addDays(selected, -5) && (
            <button
              className={styles.shortcut}
              data-left=""
              type="button"
              onClick={() => choose(previousDate, "shortcut")}
            >
              ← {agendaText.previous}
            </button>
          )}
        {todaySide && (
          <button
            className={styles.shortcut}
            data-left={todaySide === "left" ? "" : undefined}
            type="button"
            aria-label={agendaText.goToday}
            onClick={goToday}
          >
            {todaySide === "left" && "← "}
            {agendaText.today}
            {todaySide === "right" && " →"}
          </button>
        )}
        <div className={styles.selectedDateRow}>
          {selectedSide && (
            <button
              type="button"
              className={styles.selectedDateBadge}
              data-side={selectedSide}
              aria-label={agendaText.revealSelected({
                date: text.dayHeading(selected),
              })}
              onClick={() => {
                const button = selectedButton.current;
                if (!button) return;
                revealDate(strip.current!, button);
                button.focus({ preventScroll: true });
                updateStripIndicators();
              }}
            >
              {selectedSide === "left" && "← "}
              <DateTimeText language={text} usage="monthDay" date={selected} />
              （<DateTimeText language={text} usage="weekday" date={selected} />
              ）{selectedSide === "right" && " →"}
            </button>
          )}
        </div>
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

function revealDate(row: HTMLElement, button: Element, alignLeft = false) {
  const viewport = row.getBoundingClientRect();
  const target = button.getBoundingClientRect();
  const css = getComputedStyle(row);
  const peek = parseFloat(css.getPropertyValue("--date-peek"));
  const gap = parseFloat(css.columnGap);
  if (alignLeft || target.left < viewport.left - 1) {
    const inset = button.previousElementSibling ? peek + gap : 0;
    row.scrollLeft += target.left - viewport.left - inset;
  } else if (target.right > viewport.right + 1) {
    const inset =
      button.nextElementSibling instanceof HTMLButtonElement ? peek + gap : 0;
    row.scrollLeft += target.right - viewport.right + inset;
  }
}
