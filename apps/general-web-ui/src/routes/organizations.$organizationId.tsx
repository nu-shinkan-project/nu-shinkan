import { Route as RootRoute } from "./__root";
import { OrganizationEvents } from "@/components/OrganizationEvents/OrganizationEvents";
import { text } from "@/text";
import { OrganizationProfile } from "@/components/OrganizationProfile/OrganizationProfile";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/organizations/$organizationId")({
  validateSearch: (search: Record<string, unknown>): { event?: string } =>
    typeof search.event === "string" ? { event: search.event } : {},
  component: OrganizationPage,
});

function OrganizationPage() {
  const listings = RootRoute.useLoaderData();
  const { organizationId } = Route.useParams();
  const { event: requestedEventId } = Route.useSearch();
  const navigate = Route.useNavigate();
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
          <OrganizationEvents
            key={organizationId}
            name={organization.name}
            events={events}
            requestedEventId={requestedEventId}
            onDismissRequestedEvent={() => {
              void navigate({
                to: "/organizations/$organizationId",
                params: { organizationId },
                search: {},
                replace: true,
                resetScroll: false,
              });
            }}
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
