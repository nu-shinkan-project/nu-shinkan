import { matchesSchedule, type EventSchedule, type Schedule } from "./schedule";

export type Organization = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  category: string;
  affiliation?: "文サ連所属" | "体育会所属" | "名大祭実行委員";
  frequency: string | null;
  annualCost: number | null;
  activityTime?: string;
  activityPlace?: string;
  headerImageUrl?: string | null;
  website?: string | null;
  instagram?: string | null;
  x?: string | null;
};
export type Entry = {
  organization: Organization;
  event?: EventSchedule & {
    id: string;
    name: string;
    description: string;
    place: string;
  };
};
export type Filters = {
  keyword: string;
  tags: string[];
  organization?: Organization;
  schedule?: Schedule;
  category?: string;
  affiliation?: Organization["affiliation"];
  frequencies?: string[];
  maxAnnualCost?: number;
};

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖゝゞ]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) + 96),
    );
}

export function matches({ organization, event }: Entry, filters: Filters) {
  if (filters.organization && organization.id !== filters.organization.id)
    return false;
  if (
    filters.tags.length &&
    !filters.tags.some((tag) => organization.tags.includes(tag))
  )
    return false;
  if (event && filters.schedule && !matchesSchedule(event, filters.schedule))
    return false;
  if (!event) {
    const { category, affiliation, frequencies, maxAnnualCost } = filters;
    if (category !== undefined && organization.category !== category)
      return false;
    if (affiliation !== undefined && organization.affiliation !== affiliation)
      return false;
    if (
      frequencies?.length &&
      (organization.frequency === null ||
        !frequencies.includes(organization.frequency))
    )
      return false;
    if (
      maxAnnualCost !== undefined &&
      (organization.annualCost === null ||
        organization.annualCost > maxAnnualCost)
    )
      return false;
  }
  const term = normalize(filters.keyword.trim());
  const fields = [
    organization.name,
    ...organization.tags,
    ...(event ? [event.name, event.description] : [organization.description]),
  ];
  return fields.some((field) => normalize(field).includes(term));
}

export function suggestions(organizations: Organization[], input: string) {
  const term = normalize(input.trim());
  if (!term) return [];
  const contains = (text: string) => normalize(text).includes(term);
  const tags = [
    ...new Set(organizations.flatMap((organization) => organization.tags)),
  ]
    .filter(contains)
    .slice(0, 5);
  return [
    ...tags.map((tag) => ({
      kind: "tag" as const,
      name: tag,
      count: organizations.filter((organization) =>
        organization.tags.includes(tag),
      ).length,
    })),
    ...organizations
      .filter(
        (organization) =>
          contains(organization.name) || organization.tags.some(contains),
      )
      .slice(0, 5)
      .map((organization) => ({
        kind: "organization" as const,
        name: organization.name,
        organization,
      })),
  ];
}
