const photos = Object.values(
  import.meta.glob<string>("./*-placeholder.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

export function sampleOrganizationImage(id: string) {
  // Assign the photo from the ID so cards and profiles agree across reloads.
  let hash = 0;
  for (const character of id)
    hash = Math.imul(31, hash) + character.charCodeAt(0);
  return photos.length ? photos[(hash >>> 0) % photos.length] : undefined;
}
