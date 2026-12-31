import { type RefObject, useLayoutEffect, useRef } from "react";
import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { text } from "@/text";
import styles from "./DayAgenda.module.css";

type Props = {
  strip: RefObject<HTMLDivElement | null>;
  dates: string[];
  first: string;
  last: string;
};

export function YearLabels({ strip, dates, first, last }: Props) {
  const labels = useRef<HTMLDivElement>(null);
  const start = dates[0];
  const end = dates[dates.length - 1];
  const years = Array.from(
    { length: Number(end.slice(0, 4)) - Number(start.slice(0, 4)) + 1 },
    (_, i) => Number(start.slice(0, 4)) + i,
  );

  useLayoutEffect(() => {
    const row = strip.current!;
    const container = labels.current!;
    // Measure each year's full range relative to the first rendered date.
    // The first and last buttons in the DOM change as the strip loads more days.
    const index = (date: string) =>
      (Date.parse(date) - Date.parse(start)) / 86400000;
    const spans = Array.from(container.children, (node, i) => {
      const year = Number(start.slice(0, 4)) + i;
      return {
        label: node as HTMLSpanElement,
        from: Math.max(index(first), index(year + "-01-01")),
        to: Math.min(index(last), index(year + "-12-31")),
      };
    });
    const button = row.firstElementChild!;
    function position() {
      const gap = parseFloat(getComputedStyle(row).columnGap);
      const stride = button.getBoundingClientRect().width + gap;
      const scroll = row.scrollLeft;
      const width = row.clientWidth;
      for (const { label, from, to } of spans) {
        const left = Math.max(0, from * stride - scroll);
        const right = Math.min(width, (to + 1) * stride - gap - scroll);
        const visible = right - left;
        label.hidden = visible <= 40;
        if (label.hidden) continue;
        label.style.setProperty("--year-left", left + "px");
        label.style.width = visible + "px";
        label.style.opacity = String(Math.min(1, (visible - 40) / 24));
      }
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(row, { box: "border-box" });
    observer.observe(button, { box: "border-box" });
    row.addEventListener("scroll", position, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", position);
    };
  }, [strip, start, end, first, last]);

  return (
    <div aria-hidden="true" className={styles.years} ref={labels}>
      {years.map((year) => (
        <span key={year}>
          <DateTimeText language={text} usage="year" date={year + "-01-01"} />
        </span>
      ))}
    </div>
  );
}
