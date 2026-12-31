import type { ReactNode } from "react";
import styles from "./CompactHeader.module.css";

export function CompactHeader({
  brand,
  actions,
}: {
  brand: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>{brand}</div>
        {actions && <nav className={styles.actions}>{actions}</nav>}
      </div>
    </header>
  );
}
