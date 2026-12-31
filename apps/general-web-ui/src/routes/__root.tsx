import { Activity } from "react";
import { MainSearch } from "@/components/MainSearch";
import { MainHeader } from "@/components/MainHeader/MainHeader";
import { loadListings } from "@/data/listings";
import styles from "@/MainPage.module.css";
import {
  createRootRoute,
  Outlet,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";

export const Route = createRootRoute({
  loader: loadListings,
  component: AppLayout,
});

function AppLayout() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useNavigate();
  const listings = Route.useLoaderData();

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
      {/* Search controls keep their draft values while a detail route is active. */}
      <Activity mode={pathname === "/" ? "visible" : "hidden"}>
        <MainSearch listings={listings} />
      </Activity>
      <Outlet />
    </div>
  );
}
