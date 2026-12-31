import { OrganizationEvents } from "@/components/OrganizationEvents/OrganizationEvents";
import { loadListings } from "@/data/listings";
import { text } from "@/text";
import { OrganizationProfile } from "@/components/OrganizationProfile/OrganizationProfile";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/organizations/$organizationId")({
  loader: async ({ params }) => {
    const listings = await loadListings();
    const organization = listings?.organizations.find(
      ({ id }) => id === params.organizationId,
    );
    if (!organization || !listings) return null;

    const events = listings.events
      .flatMap((entry) =>
        entry.organization.id === organization.id && entry.event
          ? [entry.event]
          : [],
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
      );

    return { organization, events };
  },
  component: OrganizationPage,
});

function OrganizationPage() {
  const data = Route.useLoaderData();

  return (
    <main>
      {data ? (
        <>
          <OrganizationProfile organization={data.organization} />
          <OrganizationEvents
            name={data.organization.name}
            events={data.events}
          />
        </>
      ) : (
        <>
          <h1>{text.organizationNotFound}</h1>
          <p>{text.invalidOrganization}</p>
        </>
      )}
    </main>
  );
}
