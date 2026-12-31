import { Link } from "@tanstack/react-router";
import { ja } from "@/ja";
import type { Organization } from "@/search";
import styles from "./OrganizationCard.module.css";

const placeholder = import.meta.env.DEV
  ? "/components/OrganizationCard/station-placeholder.webp"
  : undefined;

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
  const badges = [category, affiliation].filter(
    (value) => value && value !== ja.unpublished,
  );
  const activity = [
    ...(placeholder ? [] : badges),
    frequency,
    annualCost === null ? null : ja.annualActivityCost({ cost: annualCost }),
  ]
    .filter((value) => value && value !== ja.unpublished)
    .join("　");

  return (
    <article className={styles.card}>
      <div
        className={styles.layout}
        data-has-image={placeholder ? true : undefined}
      >
        {placeholder && (
          <div className={styles.image}>
            <img
              src={placeholder}
              alt=""
              width="1024"
              height="768"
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
              <span className={styles.initial} aria-hidden="true">
                {Array.from(name)[0]}
              </span>
              <span>{name}</span>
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
                  {ja.tagLabel({ tag })}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
