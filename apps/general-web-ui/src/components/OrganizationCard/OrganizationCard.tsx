import { OrganizationIcon } from "@/components/OrganizationIcon/OrganizationIcon";
import { ListingName } from "@/components/ListingName/ListingName";
import { OrganizationHeaderImage } from "@/components/OrganizationHeaderImage/OrganizationHeaderImage";
import { Link } from "@tanstack/react-router";
import { text } from "@/text";
import type { Organization } from "@/search";
import styles from "./OrganizationCard.module.css";

export function OrganizationCard({
  organization,
  selectedTags,
  onAddTag,
}: {
  organization: Organization;
  selectedTags: string[];
  onAddTag: (tag: string) => void;
}) {
  const {
    id,
    name,
    description,
    category,
    affiliation,
    frequency,
    annualCost,
    tags,
  } = organization;
  const hasImage = Boolean(organization.headerImageUrl);
  const badges = [category, affiliation].filter(
    (value) => value && value !== text.unpublished,
  );
  const activity = [
    ...(hasImage ? [] : badges),
    frequency,
    annualCost === null ? null : text.annualActivityCost({ cost: annualCost }),
  ]
    .filter((value) => value && value !== text.unpublished)
    .join("　");

  return (
    <article className={styles.card}>
      <div className={styles.layout} data-has-image={hasImage || undefined}>
        {hasImage && (
          <div className={styles.image}>
            <OrganizationHeaderImage
              organization={organization}
              loading="lazy"
            />
            {badges.length > 0 && (
              <div className={styles.badges}>
                {badges.map((badge) => (
                  <span key={badge}>{badge}</span>
                ))}
              </div>
            )}
          </div>
        )}
        <div className={styles.content}>
          <h3>
            <Link
              className={styles.link}
              to="/organizations/$organizationId"
              params={{ organizationId: id }}
            >
              <OrganizationIcon name={name} />
              <ListingName name={name} />
            </Link>
          </h3>
          {description && <p className={styles.description}>{description}</p>}
          {activity && <p className={styles.activity}>{activity}</p>}
          {tags.length > 0 && (
            <div className={styles.tags}>
              {tags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  aria-pressed={selectedTags.includes(tag)}
                  onClick={() => onAddTag(tag)}
                >
                  {text.tagLabel({ tag })}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
