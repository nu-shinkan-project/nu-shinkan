import type { CSSProperties, ReactNode } from "react";
import styles from "./ListingName.module.css";

export function ListingName({
  name,
  children,
}: {
  name: string;
  children?: ReactNode;
}) {
  // Allow more room for full-width glyphs while keeping short names at their usual size.
  const width = Array.from(name.normalize("NFC")).reduce(
    (sum, character) => sum + (/^[\x20-\x7E]$/.test(character) ? 0.65 : 1.05),
    0,
  );

  return (
    <span
      className={styles.name}
      style={{ "--name-width": width || 1 } as CSSProperties}
    >
      <span>{children ?? name}</span>
    </span>
  );
}
