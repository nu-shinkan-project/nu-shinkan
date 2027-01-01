import { createRootRoute, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CompactHeader } from "@repo/ui/CompactHeader";
import titleImage from "@repo/ui/brand/org-title_2.svg";
import { ja } from "@/ja";
import styles from "@/RootLayout.module.css";

export const Route = createRootRoute({ component: RootLayout });

/**
 * 共通の縮小ヘッダーに切り替えるスクロール量と、元に戻すスクロール量(px)。
 * 切り替えるとヘッダーの高さが変わり、スクロール位置も動くため、
 * 2 つの値に差をつけて、境目で切り替えを繰り返さないようにする。
 */
const COMPACT_FROM = 64;
const EXPAND_BELOW = 8;

function useCompactHeader() {
  const [compact, setCompact] = useState(() => window.scrollY > COMPACT_FROM);
  useEffect(() => {
    const update = () =>
      setCompact((current) =>
        current ? window.scrollY > EXPAND_BELOW : window.scrollY > COMPACT_FROM,
      );
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return compact;
}

function RootLayout() {
  const compact = useCompactHeader();
  const brand = (
    <img src={titleImage} alt={ja.siteName} width={1200} height={200} />
  );
  return (
    <>
      {compact ? (
        <CompactHeader brand={brand} />
      ) : (
        <header className={styles.header}>{brand}</header>
      )}
      <Outlet />
    </>
  );
}
