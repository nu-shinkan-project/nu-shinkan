import type { Entry, Organization } from "../search";

export type Listings = {
  organizations: Organization[];
  events: Entry[];
};

// Replace this loader with the API client when listings are available.
// Never fall back to historical records in production.
export async function loadListings(): Promise<Listings | null> {
  if (!import.meta.env.DEV) return null;
  const { previousSiteSample } = await import("./previousSiteSample");
  return previousSiteSample();
}
