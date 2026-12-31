import { createRootRoute, Outlet } from "@tanstack/react-router";
import styles from "@/RootLayout.module.css";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <>
      <header className={styles.header}>
        <img
          className={styles.logo}
          src="/org-title-logo.svg"
          alt="名大新歓まとめ 管理"
          width={1200}
          height={200}
        />
      </header>
      <Outlet />
    </>
  );
}
