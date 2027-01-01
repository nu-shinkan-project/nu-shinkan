import type { text } from "@/text";

type DateUsage = "year" | "monthDay" | "weekday" | "dayHeading";
type Props = {
  language: Pick<typeof text, DateUsage | "eventTime">;
} & (
  | { usage: DateUsage; date: string }
  | { usage: "eventTime"; start: string; end: string | null }
);

export function DateTimeText(props: Props) {
  return props.usage === "eventTime"
    ? props.language.eventTime(props)
    : props.language[props.usage](props.date);
}
