import { groupEvents } from "../src/components/DayAgenda/days";
import { expect, it } from "vitest";
import { matches, suggestions } from "../src/search";
const organizations = [
  {
    id: "1",
    name: "写真",
    description: "フィルム",
    tags: ["写真", "散歩"],
    category: "文化系",
    frequency: "週1回",
    annualCost: 5000,
  },
  {
    id: "2",
    name: "バドミントン",
    description: "",
    tags: [],
    category: "運動系",
    frequency: null,
    annualCost: null,
  },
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

it("accepts any selected frequency alongside category, cost and search terms", () => {
  const entry = { organization: organizations[0] };
  const selected = {
    keyword: "フィルム",
    tags: ["散歩"],
    category: "文化系",
    frequencies: ["月1回", "週1回"],
    maxAnnualCost: 5000,
  };
  expect(matches(entry, selected)).toBe(true);
  expect(matches(entry, { ...selected, category: "運動系" })).toBe(false);
  expect(matches(entry, { ...selected, frequencies: ["月1回"] })).toBe(false);
  expect(matches(entry, { ...selected, maxAnnualCost: 4999 })).toBe(false);
  expect(matches(entry, { ...selected, tags: ["音楽"] })).toBe(false);
  expect(matches(entry, { ...selected, keyword: "風景" })).toBe(false);
});

it("distinguishes unpublished values from optional participation and zero cost", () => {
  const organization = organizations[1];
  const optional = { ...filters, frequencies: ["任意参加"] };
  const free = { ...filters, maxAnnualCost: 0 };
  expect(matches({ organization }, { ...filters, frequencies: [] })).toBe(true);
  expect(matches({ organization }, optional)).toBe(false);
  expect(matches({ organization }, free)).toBe(false);
  expect(
    matches(
      { organization: { ...organization, frequency: "任意参加" } },
      optional,
    ),
  ).toBe(true);
  expect(
    matches({ organization: { ...organization, annualCost: 0 } }, free),
  ).toBe(true);
  expect(matches({ organization: organizations[0] }, free)).toBe(false);
});

it("ignores organization-only conditions for events", () => {
  expect(
    matches(events[0], {
      ...filters,
      category: "運動系",
      frequencies: ["月1回"],
      maxAnnualCost: 0,
    }),
  ).toBe(true);
});

it("counts an overnight match only on its starting date and orders by start time", () => {
  const date = "2026-04-01";
  const overnight = {
    ...events[0],
    event: {
      ...events[0].event,
      date,
      start: "23:00",
      endDate: "2026-04-02",
      end: "02:00",
    },
  };
  const early = {
    ...events[0],
    event: { ...events[0].event, id: "2", date, start: "09:00" },
  };
  expect(
    matches(overnight, { ...filters, schedule: { weekdays: [4], ranges: [] } }),
  ).toBe(true);
  const days = groupEvents([overnight, early]);
  expect([...days.keys()]).toEqual([date]);
  expect(days.get(date)).toEqual([early, overnight]);
});
