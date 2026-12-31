import { DateTimeText } from "@/components/DateTimeText/DateTimeText";
import { ja } from "@/ja";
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
        <DateTimeText language={ja} usage="monthDay" date={date} />
      </strong>
      <span>
        （<DateTimeText language={ja} usage="weekday" date={date} />）
      </span>
    </div>
  );
}
