import { useEffect, useState } from "react";
import { eventCutoff } from "@/schedule";
import type { Entry } from "@/search";

export function useFinishedEvents(events: NonNullable<Entry["event"]>[]) {
  const [now, setNow] = useState(Date.now);
  const finished = new Set<string>();
  let next = Infinity;
  for (const event of events) {
    const cutoff = eventCutoff(event);
    if (cutoff <= now) finished.add(event.id);
    else next = Math.min(next, cutoff);
  }

  useEffect(() => {
    if (!Number.isFinite(next)) return;
    const refresh = () => setNow(Date.now());
    // Wake at least daily even when the next event is months away.
    const timer = window.setTimeout(
      refresh,
      Math.min(next - Date.now(), 86400000),
    );
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [next, now]);

  return finished;
}
