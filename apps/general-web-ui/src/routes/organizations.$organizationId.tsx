import { Route as RootRoute } from "./__root";
import { OrganizationEvents } from "@/components/OrganizationEvents/OrganizationEvents";
import { text } from "@/text";
import { OrganizationProfile } from "@/components/OrganizationProfile/OrganizationProfile";
import {
  createFileRoute,
  useLocation,
  useRouter,
} from "@tanstack/react-router";

declare module "@tanstack/react-router" {
  interface HistoryState {
    eventResults?: { openerId: string; scrollY: number };
  }
}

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
  const router = useRouter();
  const eventResults = useLocation({
    select: (location) => location.state.eventResults,
  });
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

  function viewOrganization() {
    return navigate({
      to: "/organizations/$organizationId",
      params: { organizationId },
      search: {},
      replace: true,
      resetScroll: false,
    });
  }

  function dismissEvent() {
    if (!eventResults || !router.history.canGoBack()) {
      void viewOrganization();
      return;
    }

    const unsubscribe = router.subscribe("onRendered", ({ toLocation }) => {
      unsubscribe();
      if (toLocation.pathname !== "/") return;
      requestAnimationFrame(() => {
        window.scrollTo(0, eventResults.scrollY);
        document
          .getElementById(eventResults.openerId)
          ?.focus({ preventScroll: true });
      });
    });
    router.history.back();
  }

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
            onDismissRequestedEvent={dismissEvent}
            onViewOrganization={
              eventResults && requestedEventId
                ? () => {
                    void viewOrganization().then(() => {
                      requestAnimationFrame(() => {
                        window.scrollTo(0, 0);
                        document
                          .querySelector<HTMLElement>("main h1")
                          ?.focus({ preventScroll: true });
                      });
                    });
                  }
                : undefined
            }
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
