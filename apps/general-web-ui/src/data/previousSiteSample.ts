import { ja } from "../ja";
import type { Listings } from "./listings";
type Snapshot = {
  organizations: { id: string; name: string; desc: string; tags: string[] }[];
  events: {
    organizationId: string;
    id: number;
    name: string;
    desc: string;
    date: string;
    start: string;
    end: string | null;
    place: string;
  }[];
};

// Only this adapter depends on the development fixture format.
export async function previousSiteSample(): Promise<Listings | null> {
  // Keep the development fixture optional so the app can run without it.
  const files = import.meta.glob<Snapshot>("./previous-site.sample.json", {
    import: "default",
  });
  const load = files["./previous-site.sample.json"];
  if (!load) return null;
  const snapshot = await load();
  const organizations = snapshot.organizations.map(
    ({ id, name, desc, tags }) => ({
      id,
      name,
      description: desc,
      tags,
    }),
  );
  const organizationsById = new Map(
    organizations.map((organization) => [organization.id, organization]),
  );
  const weekday = new Intl.DateTimeFormat("ja-JP", {
    weekday: "short",
    timeZone: "Asia/Tokyo",
  });
  const events = snapshot.events.map(
    ({ organizationId, id, name, desc, date, start, end, place }) => {
      const organization = organizationsById.get(organizationId);
      if (!organization)
        throw new Error("Unknown sample organization: " + organizationId);
      const [, month, day] = date.split("-").map(Number);
      const label = weekday.format(new Date(date + "T00:00:00+09:00"));
      return {
        organization,
        event: {
          id: String(id),
          name,
          description: desc,
          date: `${month}/${day} (${label})`,
          time: ja.eventTime({ start, end }),
          place,
        },
      };
    },
  );
  return { organizations, events };
}
