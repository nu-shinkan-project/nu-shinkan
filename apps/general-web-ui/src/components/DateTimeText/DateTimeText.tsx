import type { ja } from "@/ja";

type Props = {
  language: Pick<typeof ja, "eventCardDate" | "eventTime">;
} & (
  | { usage: "eventCardDate"; date: string }
  | { usage: "eventTime"; start: string; end: string | null }
);

export function DateTimeText(props: Props) {
  return props.usage === "eventCardDate"
    ? props.language.eventCardDate(props.date)
    : props.language.eventTime(props);
}
