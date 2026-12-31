import { MainHeader } from "@/components/MainHeader/MainHeader";
import styles from "@/MainPage.module.css";
import {
  createRootRoute,
  Outlet,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";

export const Route = createRootRoute({ component: AppLayout });

function AppLayout() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useNavigate();

  async function returnToSearch() {
    if (pathname !== "/") await navigate({ to: "/" });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      document
        .querySelector<HTMLButtonElement>(
          '#search-tabs button[aria-pressed="true"]',
        )
        ?.focus({ preventScroll: true });
    });
  }

  return (
    <div className={styles.page}>
      <MainHeader
        compact={pathname !== "/"}
        onReturn={() => void returnToSearch()}
      />
      <Outlet />
    </div>
  );
}
