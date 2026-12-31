import type { Entry, Organization } from "../search";

export type Listings = {
  organizations: Organization[];
  events: Entry[];
};

// Replace this loader with the API client when listings are available.
export async function loadListings(): Promise<Listings | null> {
  if (import.meta.env.DEV) {
    const { previousSiteSample } = await import("./previousSiteSample");
    return previousSiteSample();
  }
  if (import.meta.env.VITE_DEPLOY_CHANNEL === "preview") {
    const { fictionalListings } = await import("./fictionalListings.sample");
    return fictionalListings();
  }
  return null;
}
