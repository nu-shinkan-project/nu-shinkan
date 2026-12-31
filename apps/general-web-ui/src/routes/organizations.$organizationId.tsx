import { loadListings } from "@/data/listings";
import { ja } from "@/ja";
import styles from "@/components/OrganizationProfile/OrganizationProfile.module.css";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/organizations/$organizationId")({
  loader: async ({ params }) => {
    const listings = await loadListings();
    return listings?.organizations.find(
      ({ id }) => id === params.organizationId,
    );
  },
  component: OrganizationPage,
});

function OrganizationPage() {
  const organization = Route.useLoaderData();

  return (
    <main>
      {organization ? (
        <>
          <h1>{organization.name}</h1>
          <p>{organization.category}</p>
          <p className={styles.description}>
            {organization.description || ja.organizationDescriptionUnavailable}
          </p>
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
