import { expect, it } from "vitest";
import {
  addDays,
  automaticReferenceDate,
  calendarDays,
  todayInJapan,
} from "../src/calendar";

it("changes the date at midnight in Japan", () => {
  expect(todayInJapan(new Date("2026-12-31T14:59:59.999Z"))).toBe("2026-12-31");
  expect(todayInJapan(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
});

it("uses the earliest matching day from today onward regardless of order", () => {
  const dates = ["2026-04-09", "2026-03-30", "2026-04-02"];
  expect(automaticReferenceDate(dates, "2026-04-01")).toBe("2026-04-02");
  expect(automaticReferenceDate(dates, "2026-04-02")).toBe("2026-04-02");
});

it("falls back to today for past-only or empty results", () => {
  const today = "2026-04-01";
  expect(automaticReferenceDate(["2026-03-31"], today)).toBe(today);
  expect(automaticReferenceDate([], today)).toBe(today);
});

it("keeps consecutive days across leap days and year boundaries", () => {
  expect(calendarDays(addDays("2024-03-01", -2), 3)).toEqual([
    "2024-02-28",
    "2024-02-29",
    "2024-03-01",
  ]);
  expect(calendarDays("2026-12-31", 2)).toEqual(["2026-12-31", "2027-01-01"]);
});
