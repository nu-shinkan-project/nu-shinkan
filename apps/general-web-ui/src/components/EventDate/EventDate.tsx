import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { text } from "@/text";
import styles from "./EventDate.module.css";

export function EventDate({
  date,
  className,
}: {
  date: string;
  className?: string;
}) {
  return (
    <div className={className ? `${styles.date} ${className}` : styles.date}>
      <strong>
        <DateTimeText language={text} usage="monthDay" date={date} />
      </strong>
      <span>
        （<DateTimeText language={text} usage="weekday" date={date} />）
      </span>
    </div>
  );
}
