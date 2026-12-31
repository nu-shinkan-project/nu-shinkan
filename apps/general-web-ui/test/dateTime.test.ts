import { expect, it } from "vitest";
import { ja } from "../src/ja";

it("uses the weekday of the published Japanese calendar date", () => {
  expect(ja.weekday("2026-01-01")).toBe("木");
  expect(ja.weekday("2024-02-29")).toBe("木");
});

it("leaves the event time range open when the end is unpublished", () => {
  expect(ja.eventTime({ start: "13:00", end: "15:00" })).toBe("13:00〜15:00");
  expect(ja.eventTime({ start: "13:00", end: null })).toBe("13:00〜");
});
