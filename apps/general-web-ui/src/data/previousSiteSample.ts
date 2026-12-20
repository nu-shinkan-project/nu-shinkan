import { ja } from "../ja";
import type { Listings } from "./listings";
type Snapshot = {
  groups: { id: string; name: string; desc: string; tags: string[] }[];
  events: {
    org: string;
    id: number;
    name: string;
    desc: string;
    date: string;
    start: string;
    end: string | null;
    place: string;
  }[];
};

// Only this adapter depends on the previous site's export format.
export async function previousSiteSample(): Promise<Listings | null> {
  // The privately shared export is optional. A static import would break clean checkouts.
  const files = import.meta.glob<Snapshot>("./previous-site.sample.json", {
    import: "default",
  });
  const load = files["./previous-site.sample.json"];
  if (!load) return null;
  const snapshot = await load();
  const groups = snapshot.groups.map(({ id, name, desc, tags }) => ({
    id,
    name,
    description: desc,
    tags,
  }));
  const byId = new Map(groups.map((group) => [group.id, group]));
  const weekday = new Intl.DateTimeFormat("ja-JP", {
    weekday: "short",
    timeZone: "Asia/Tokyo",
  });
  const events = snapshot.events.map(
    ({ org, id, name, desc, date, start, end, place }) => {
      const group = byId.get(org);
      if (!group) throw new Error("Unknown sample group: " + org);
      const [, month, day] = date.split("-").map(Number);
      const label = weekday.format(new Date(date + "T00:00:00+09:00"));
      return {
        group,
        event: {
          id: String(id),
          name,
          description: desc,
          date: `${month}/${day} (${label})`,
          time: `${start}–${end || ja.missingEnd}`,
          place,
        },
      };
    },
  );
  return { groups, events };
}
