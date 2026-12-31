// Calendar dates use YYYY-MM-DD throughout, so they compare chronologically.
const tokyoDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Tokyo",
});

export function todayInJapan(now = new Date()) {
  return tokyoDate.format(now);
}

export function automaticReferenceDate(
  dates: readonly string[],
  today: string,
) {
  let earliest: string | undefined;
  for (const date of dates) {
    if (date >= today && (!earliest || date < earliest)) earliest = date;
  }
  return earliest ?? today;
}

// Use UTC arithmetic on date-only strings to avoid device time zone shifts.
export function addDays(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function calendarDays(first: string, count: number) {
  return Array.from({ length: count }, (_, index) => addDays(first, index));
}
