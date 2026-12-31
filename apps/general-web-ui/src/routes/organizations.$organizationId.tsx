import { Route as RootRoute } from "./__root";
import { OrganizationEvents } from "@/components/OrganizationEvents/OrganizationEvents";
import { text } from "@/text";
import { OrganizationProfile } from "@/components/OrganizationProfile/OrganizationProfile";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/organizations/$organizationId")({
  component: OrganizationPage,
});

function OrganizationPage() {
  const listings = RootRoute.useLoaderData();
  const { organizationId } = Route.useParams();
  const organization = listings?.organizations.find(
    ({ id }) => id === organizationId,
  );
  const events = (listings?.events ?? [])
    .flatMap((entry) =>
      entry.organization.id === organizationId && entry.event
        ? [entry.event]
        : [],
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
    );

  return (
    <main>
      {organization ? (
        <>
          <OrganizationProfile organization={organization} />
          <OrganizationEvents name={organization.name} events={events} />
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
