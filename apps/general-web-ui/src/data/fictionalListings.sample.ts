import { fictionalEvents } from "./fictionalEvents.sample";
import { fictionalOrganizations } from "./fictionalOrganizations.sample";
import type { Listings } from "./listings";

export function fictionalListings(): Listings {
  return {
    organizations: fictionalOrganizations,
    events: fictionalEvents(),
  };
}
