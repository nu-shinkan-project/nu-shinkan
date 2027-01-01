import type { text } from "@/text";

type DateUsage = "year" | "monthDay" | "weekday" | "dayHeading";
type Props = {
  language: Pick<typeof text, DateUsage | "eventTime" | "eventDates">;
} & (
  | { usage: DateUsage; date: string }
  | { usage: "eventDates"; date: string; endDate: string }
  | { usage: "eventTime"; start: string; end: string | null }
);

export function DateTimeText(props: Props) {
  if (props.usage === "eventTime") return props.language.eventTime(props);
  if (props.usage === "eventDates") return props.language.eventDates(props);
  return props.language[props.usage](props.date);
}
