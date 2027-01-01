import type { Organization } from "@/search";

export function OrganizationHeaderImage({
  organization,
  className,
  loading = "eager",
}: {
  organization: Pick<Organization, "headerImageUrl">;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  if (!organization.headerImageUrl) return null;

  return (
    <img
      className={className}
      src={organization.headerImageUrl}
      alt=""
      loading={loading}
    />
  );
}
