import styles from "./OrganizationIcon.module.css";

export function OrganizationIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={className ? `${styles.initial} ${className}` : styles.initial}
      aria-hidden="true"
    >
      {Array.from(name)[0]}
    </span>
  );
}
