import { OrganizationIcon } from "@/components/OrganizationIcon/OrganizationIcon";
import { ListingName } from "@/components/ListingName/ListingName";
import { OrganizationHeaderImage } from "@/components/OrganizationHeaderImage/OrganizationHeaderImage";
import { text } from "@/text";
import type { Organization } from "@/search";
import styles from "./OrganizationProfile.module.css";

function officialUrl(value?: string | null) {
  const url = value ? URL.parse(value) : null;
  return url?.protocol === "https:" || url?.protocol === "http:"
    ? url.href
    : null;
}

export function OrganizationProfile({
  organization,
}: {
  organization: Organization;
}) {
  const labels = text.organizationProfile;
  const website = officialUrl(organization.website);
  const instagram = officialUrl(organization.instagram);
  const x = officialUrl(organization.x);
  const facts = [
    [labels.frequency, organization.frequency],
    [labels.activityTime, organization.activityTime],
    [
      labels.annualCost,
      organization.annualCost === null
        ? null
        : text.approximateYen({ cost: organization.annualCost }),
    ],
    [labels.activityPlace, organization.activityPlace],
  ] as const;

  return (
    <article className={styles.profile}>
      <OrganizationHeaderImage
        organization={organization}
        className={styles.image}
      />
      <div className={styles.content}>
        <div className={styles.title}>
          <OrganizationIcon
            name={organization.name}
            className={styles.initial}
          />
          <div className={styles.titleText}>
            <h1 tabIndex={-1}>
              <ListingName name={organization.name} />
            </h1>
            <p>
              {[organization.category, organization.affiliation]
                .filter(Boolean)
                .join("　")}
            </p>
          </div>
        </div>
        {(website || instagram || x) && (
          <nav className={styles.links} aria-label={labels.links}>
            {website && (
              <a
                className={styles.website}
                href={website}
                target="_blank"
                rel="noopener"
              >
                {labels.website}
              </a>
            )}
            {instagram && (
              <a
                className={`${styles.social} ${styles.instagram}`}
                href={instagram}
                target="_blank"
                rel="noopener"
                aria-label={labels.instagram}
                title={labels.instagram}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
            )}
            {x && (
              <a
                className={`${styles.social} ${styles.x}`}
                href={x}
                target="_blank"
                rel="noopener"
                aria-label={labels.x}
                title={labels.x}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.6 22H2.5l7.3-8.4L2.1 2h6.4L13 8.8 18.9 2Zm-1.1 18h1.7L7.5 3.9H5.7L17.8 20Z" />
                </svg>
              </a>
            )}
          </nav>
        )}
        <section aria-labelledby="organization-about">
          <h2 id="organization-about">{labels.about}</h2>
          <p className={styles.description}>
            {organization.description ||
              text.organizationDescriptionUnavailable}
          </p>
        </section>
        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || text.unpublished}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
