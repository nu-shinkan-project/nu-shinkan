import { expect, it } from "vitest";
import {
  eventCutoff,
  matchesSchedule,
  projectTimetable,
  resolveTimeRange,
  timetable,
} from "../src/schedule";

const date = "2026-03-24"; // Tuesday

// Same order as 判定例 in docs/design/datetime-general-web-ui.md.
it.each([
  // Selection, start, end, expected match
  ["period1", "08:00", "09:00", true],
  ["period1", "10:15", "10:30", true],
  ["period1", "10:30", "11:00", false],
  ["period2", "10:00", "10:30", false],
  ["period2", "11:30", "12:15", true],
  ["period2", "12:15", "12:45", false],
  ["lunch", "12:15", "12:45", true],
  ["period3", "14:30", "14:45", true],
  ["period3", "14:45", "15:00", false],
  ["period6", "19:45", "20:15", false],
  ["period1", "10:20", null, true],
  ["period1", "10:30", null, false],
  ["period1", "08:00", null, false],
  // Additional checks at the start of period 1.
  ["period1", "08:00", "08:45", false],
  ["period1", "08:45", null, true],
] as const)(
  "%s with event %s–%s matches %s",
  (period, start, end, expected) => {
    expect(
      matchesSchedule(
        { date, start, end },
        { weekdays: [], ranges: [timetable[period]] },
      ),
    ).toBe(expected);
  },
);

it("projects the union of overlapping and adjacent ranges onto exact timetable slots", () => {
  expect(
    projectTimetable([
      { start: "10:15", end: "12:00" },
      { start: "08:45", end: "10:30" },
      { start: "12:00", end: "13:00" },
    ]),
  ).toEqual({
    periods: [timetable.period1, timetable.period2, timetable.lunch],
    custom: [],
  });
});

it("preserves a partial interval without filling a gap or expanding a slot", () => {
  const partial = { start: "09:00", end: "10:00" };
  expect(projectTimetable([timetable.period2, partial])).toEqual({
    periods: [timetable.period2],
    custom: [partial],
  });
});

it("matches either selected range and excludes the gap between them", () => {
  const ranges = [timetable.period2, timetable.night];
  const matches = (start: string, end: string | null) =>
    matchesSchedule({ date, start, end }, { weekdays: [], ranges });
  expect(matches("11:30", "12:15")).toBe(true);
  expect(matches("12:00", "12:45")).toBe(false);
  expect(matches("19:45", null)).toBe(true);
  expect(matches("23:59", null)).toBe(true);
});

it("checks the selected hours on the selected weekday across midnight", () => {
  const event = { date, start: "23:30", endDate: "2026-03-25", end: "01:00" };
  const ranges = [{ start: "00:30", end: "02:00" }];
  expect(matchesSchedule(event, { weekdays: [2], ranges })).toBe(false);
  expect(matchesSchedule(event, { weekdays: [0, 3], ranges })).toBe(true);
  expect(matchesSchedule(event, { weekdays: [3], ranges: [] })).toBe(true);
  expect(
    matchesSchedule({ ...event, end: "00:00" }, { weekdays: [3], ranges: [] }),
  ).toBe(false);
  expect(
    matchesSchedule({ ...event, end: null }, { weekdays: [3], ranges }),
  ).toBe(false);
});

it("matches intermediate days and preserves unrestricted searches", () => {
  const event = { date, start: "23:30", endDate: "2026-03-26", end: "01:00" };
  expect(
    matchesSchedule(event, { weekdays: [3], ranges: [timetable.lunch] }),
  ).toBe(true);
  expect(matchesSchedule(event, { weekdays: [], ranges: [] })).toBe(true);
});

it.each([
  ["", "", "empty"],
  ["12:00", "12:00", "invalid"],
  ["13:00", "12:00", "invalid"],
  ["", "00:00", "invalid"],
])("classifies custom range %s–%s as %s", (start, end, status) => {
  expect(resolveTimeRange({ start, end }).status).toBe(status);
});

it.each([
  ["", "08:45", "00:00", "08:45"],
  ["23:59", "", "23:59", "24:00"],
  ["00:00", "", "00:00", "24:00"],
  ["10:30", "12:00", "10:30", "12:00"],
])(
  "resolves custom range %s–%s within the selected day",
  (start, end, from, until) => {
    expect(resolveTimeRange({ start, end })).toEqual({
      status: "valid",
      range: { start: from, end: until },
    });
  },
);

it("keeps events with no end time until midnight in Japan", () => {
  expect(eventCutoff({ date, start: "12:00", end: null })).toBe(
    Date.parse("2026-03-24T15:00:00Z"),
  );
});
it("uses the published end date for an overnight event", () => {
  expect(
    eventCutoff({ date, start: "23:30", endDate: "2026-03-25", end: "01:00" }),
  ).toBe(Date.parse("2026-03-24T16:00:00Z"));
});
