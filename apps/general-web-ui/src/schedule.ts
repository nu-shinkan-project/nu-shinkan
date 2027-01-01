export type TimeRange = { start: string; end: string };

// Native time fields provide zero-padded HH:mm values or an empty string.
export function resolveTimeRange(input: TimeRange) {
  if (!input.start && !input.end) return { status: "empty" } as const;
  const start = input.start || "00:00";
  const end = input.end || "24:00";
  if (start >= end) return { status: "invalid" } as const;
  return { status: "valid", range: { start, end } } as const;
}

export const timetable = {
  earlyMorning: { start: "00:00", end: "08:45" },
  period1: { start: "08:45", end: "10:30" },
  period2: { start: "10:30", end: "12:00" },
  lunch: { start: "12:00", end: "13:00" },
  period3: { start: "13:00", end: "14:45" },
  period4: { start: "14:45", end: "16:30" },
  period5: { start: "16:30", end: "18:15" },
  period6: { start: "18:15", end: "19:45" },
  night: { start: "19:45", end: "24:00" },
} as const;

export function projectTimetable(ranges: readonly TimeRange[]) {
  const merged: TimeRange[] = [];
  for (const range of [...ranges].sort((a, b) =>
    a.start.localeCompare(b.start),
  )) {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) {
      if (range.end > previous.end) previous.end = range.end;
    } else {
      merged.push({ ...range });
    }
  }

  const periods: TimeRange[] = [];
  const custom: TimeRange[] = [];
  for (const range of merged) {
    const wholePeriods = Object.values(timetable).filter(
      (period) => period.start >= range.start && period.end <= range.end,
    );
    if (
      wholePeriods[0]?.start === range.start &&
      wholePeriods.at(-1)?.end === range.end
    ) {
      periods.push(...wholePeriods);
    } else {
      custom.push(range);
    }
  }
  return { periods, custom };
}

export type Schedule = {
  weekdays: number[]; // Sunday = 0
  ranges: TimeRange[]; // Only the active mode's ranges
};

export type EventSchedule = {
  date: string;
  start: string;
  endDate?: string;
  end: string | null;
};

const fullDay = [{ start: "00:00", end: "24:00" }];

function minutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function matchesSchedule(
  event: EventSchedule,
  { weekdays, ranges }: Schedule,
) {
  if (!weekdays.length && !ranges.length) return true;

  // The dates are already Japanese calendar dates. Use UTC for calendar
  // arithmetic so the browser's time zone and DST cannot shift weekdays.
  const firstDay = new Date(event.date);
  const lastDay =
    event.end && event.endDate ? new Date(event.endDate) : firstDay;
  const days = (lastDay.getTime() - firstDay.getTime()) / 86_400_000;
  const start = minutes(event.start);
  const end = event.end === null ? null : days * 1440 + minutes(event.end);
  if (end !== null && end <= start) return false;

  const windows = ranges.length ? ranges : fullDay;
  for (let day = 0; day <= days; day++) {
    const weekday = (firstDay.getUTCDay() + day) % 7;
    if (weekdays.length && !weekdays.includes(weekday)) continue;
    for (const range of windows) {
      const from = day * 1440 + minutes(range.start);
      const until = day * 1440 + minutes(range.end);
      if (from >= until) continue;
      if (start < until && (end === null ? start >= from : end > from))
        return true;
    }
  }
  return false;
}

// A missing end keeps the listing visible until the next Japanese midnight.
export function eventCutoff({ date, endDate, end }: EventSchedule) {
  return end
    ? Date.parse(`${endDate ?? date}T${end}:00+09:00`)
    : Date.parse(`${date}T24:00:00+09:00`);
}
