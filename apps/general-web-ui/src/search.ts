export type Group = {
  id: string;
  name: string;
  description: string;
  tags: string[];
};
export type Entry = {
  group: Group;
  event?: {
    id: string;
    name: string;
    description: string;
    date: string;
    time: string;
    place: string;
  };
};
export type Filters = { keyword: string; tags: string[]; group?: Group };

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖゝゞ]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) + 96),
    );
}

export function matches({ group, event }: Entry, filters: Filters) {
  if (filters.group && group.id !== filters.group.id) return false;
  if (
    filters.tags.length &&
    !filters.tags.some((tag) => group.tags.includes(tag))
  )
    return false;
  const term = normalize(filters.keyword.trim());
  const fields = [
    group.name,
    ...group.tags,
    ...(event ? [event.name, event.description] : [group.description]),
  ];
  return fields.some((field) => normalize(field).includes(term));
}

export function suggestions(groups: Group[], input: string) {
  const term = normalize(input.trim());
  if (!term) return [];
  const contains = (text: string) => normalize(text).includes(term);
  const tags = [...new Set(groups.flatMap((group) => group.tags))]
    .filter(contains)
    .slice(0, 5);
  return [
    ...tags.map((tag) => ({
      kind: "tag" as const,
      name: tag,
      count: groups.filter((group) => group.tags.includes(tag)).length,
    })),
    ...groups
      .filter((group) => contains(group.name) || group.tags.some(contains))
      .slice(0, 5)
      .map((group) => ({ kind: "group" as const, name: group.name, group })),
  ];
}
