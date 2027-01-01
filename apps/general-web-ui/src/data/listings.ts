import type { Entry, Organization } from "../search";

export type Listings = {
  organizations: Organization[];
  events: Entry[];
};

type FixtureLoader = () => Listings | Promise<Listings>;

export async function loadListings(): Promise<Listings | null> {
  // Exact globs keep the fixture directory optional and let Vite exclude it
  // from builds for channels that use the live data source.
  const fixture = import.meta.env.DEV
    ? import.meta.glob<FixtureLoader>("./fixtures/development.ts", {
        import: "loadFixtureListings",
      })["./fixtures/development.ts"]
    : import.meta.env.VITE_DEPLOY_CHANNEL === "preview"
      ? import.meta.glob<FixtureLoader>("./fixtures/preview.ts", {
          import: "loadFixtureListings",
        })["./fixtures/preview.ts"]
      : undefined;
  if (!fixture) return null;
  return (await fixture())();
}
