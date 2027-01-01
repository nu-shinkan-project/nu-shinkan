import type { ja } from "@/ja";

type DateUsage =
  "eventCardDate" | "year" | "monthDay" | "weekday" | "dayHeading";
type Props = {
  language: Pick<typeof ja, DateUsage | "eventTime">;
} & (
  | { usage: DateUsage; date: string }
  | { usage: "eventTime"; start: string; end: string | null }
);

export function DateTimeText(props: Props) {
  return props.usage === "eventTime"
    ? props.language.eventTime(props)
    : props.language[props.usage](props.date);
}
