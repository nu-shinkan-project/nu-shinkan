import { OrganizationEvents } from "@/components/OrganizationEvents/OrganizationEvents";
import { loadListings } from "@/data/listings";
import { ja } from "@/ja";
import styles from "@/components/OrganizationProfile/OrganizationProfile.module.css";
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
          <h1>{data.organization.name}</h1>
          <p>{data.organization.category}</p>
          <p className={styles.description}>
            {data.organization.description ||
              ja.organizationDescriptionUnavailable}
          </p>
          <OrganizationEvents
            name={data.organization.name}
            events={data.events}
          />
        </>
      ) : (
        <>
          <h1>{ja.organizationNotFound}</h1>
          <p>{ja.invalidOrganization}</p>
        </>
      )}
    </main>
  );
}
