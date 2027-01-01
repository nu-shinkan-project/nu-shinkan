import { fictionalEvents } from "./fictionalEvents";
import { fictionalOrganizations } from "./fictionalOrganizations";
import type { Listings } from "../listings";

export function loadFixtureListings(): Listings {
  return {
    organizations: fictionalOrganizations,
    events: fictionalEvents(),
  };
}
