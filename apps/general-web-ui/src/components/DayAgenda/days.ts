import type { Entry } from "@/search";

export function groupEvents(results: Entry[]) {
  const days = new Map<string, Required<Entry>[]>();
  for (const { event, organization } of results) {
    if (!event) continue;
    const entries = days.get(event.date) ?? [];
    entries.push({ event, organization });
    days.set(event.date, entries);
  }
  for (const entries of days.values()) {
    entries.sort((a, b) => a.event.start.localeCompare(b.event.start));
  }
  return days;
}
