import { expect, it } from "vitest";
import { matches, suggestions } from "../src/search";
const organizations = [
  { id: "1", name: "写真", description: "フィルム", tags: ["写真", "散歩"] },
  { id: "2", name: "バドミントン", description: "", tags: [] },
];
const events = [
  {
    organization: organizations[0],
    event: {
      id: "1",
      name: "撮影",
      description: "",
      date: "",
      start: "",
      end: null,
      place: "",
    },
  },
];

const filters = { keyword: "", tags: [] };
it("matches kana, width and case variants", () => {
  expect(
    matches(
      { organization: { ...organizations[0], name: "ＡＢＣテニス" } },
      { ...filters, keyword: "abcてにす" },
    ),
  ).toBe(true);
  expect(
    matches(
      { organization: organizations[1] },
      { ...filters, keyword: "ﾊﾞﾄﾞ" },
    ),
  ).toBe(true);
});
it("searches host tags but excludes host descriptions from event searches", () => {
  expect(matches(events[0], { ...filters, keyword: "散歩" })).toBe(true);
  expect(matches(events[0], { ...filters, keyword: "フィルム" })).toBe(false);
  expect(
    matches(
      { organization: organizations[0] },
      { ...filters, keyword: "フィルム" },
    ),
  ).toBe(true);
});
it("combines tags with OR and other filters with AND", () => {
  const selected = {
    keyword: "撮影",
    tags: ["写真", "音楽"],
    organization: organizations[0],
  };
  expect(events.filter((e) => matches(e, selected))).toEqual([events[0]]);
  expect(matches(events[0], { ...selected, tags: ["音楽"] })).toBe(false);
  expect(
    matches(events[0], { ...selected, organization: organizations[1] }),
  ).toBe(false);
});
it("counts each organization and limits the two suggestion categories separately", () => {
  const many = Array.from({ length: 7 }, (_, i) => ({
    ...organizations[0],
    name: String(i),
    tags: ["写真", "写真" + i],
  }));
  const items = suggestions(many, "写真");
  expect(items).toHaveLength(10);
  expect(items[0]).toEqual({ kind: "tag", name: "写真", count: 7 });
  expect(items.filter((i) => i.kind === "organization")).toHaveLength(5);
});

it("requires the schedule and keyword to match the same event", () => {
  const entry = {
    organization: organizations[0],
    event: {
      ...events[0].event,
      date: "2026-03-24",
      start: "13:00",
      end: null,
    },
  };
  const schedule = {
    weekdays: [2],
    ranges: [{ start: "13:00", end: "14:00" }],
  };
  const selected = { ...filters, keyword: "撮影", schedule };
  expect(matches(entry, selected)).toBe(true);
  expect(matches(entry, { ...selected, keyword: "音楽" })).toBe(false);
  expect(
    matches(entry, { ...selected, schedule: { ...schedule, weekdays: [3] } }),
  ).toBe(false);
});
