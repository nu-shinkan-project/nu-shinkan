import { loadFixtureListings as fictionalListings } from "./preview";
import { sampleOrganizationImage } from "./organizationImage";
import type { Listings } from "../listings";
import type { Organization } from "../../search";
type Snapshot = {
  organizations: {
    id: string;
    name: string;
    desc: string;
    tags: string[];
    cat: string;
    affiliation?: Organization["affiliation"];
    freq: string | null;
    fee: number | null;
    time: string;
    place: string;
    website: string | null;
    instagram: string | null;
    x: string | null;
  }[];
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
export async function loadFixtureListings(): Promise<Listings> {
  // Keep the development fixture optional so the app can run without it.
  const files = import.meta.glob<Snapshot>("./previous-site.sample.json", {
    import: "default",
  });
  const load = files["./previous-site.sample.json"];
  if (!load) return fictionalListings();
  const snapshot = await load();
  const organizations = snapshot.organizations.map(
    ({
      id,
      name,
      desc,
      tags,
      cat,
      affiliation,
      freq,
      fee,
      time,
      place,
      website,
      instagram,
      x,
    }) => ({
      id,
      name,
      description: desc,
      tags,
      category: cat,
      affiliation,
      frequency: freq,
      annualCost: fee,
      headerImageUrl: sampleOrganizationImage(id),
      activityTime: time,
      activityPlace: place,
      website,
      instagram,
      x,
    }),
  );
  const organizationsById = new Map(
    organizations.map((organization) => [organization.id, organization]),
  );
  const events = snapshot.events.map(
    ({ organizationId, id, name, desc, date, start, end, place }) => {
      const organization = organizationsById.get(organizationId);
      if (!organization)
        throw new Error("Unknown sample organization: " + organizationId);
      return {
        organization,
        event: {
          id: String(id),
          name,
          description: desc,
          date,
          start,
          end,
          place,
        },
      };
    },
  );
  const fictional = fictionalListings();
  return {
    organizations: [...organizations, ...fictional.organizations],
    events: [...events, ...fictional.events],
  };
}
