import { useLayoutEffect, useRef } from "react";
import titleImage from "@/assets/title-icon.svg";
import { ja } from "@/ja";
import styles from "./MainHeader.module.css";

export function MainHeader({
  compact,
  onReturn,
}: {
  compact: boolean;
  onReturn: () => void;
}) {
  const header = useRef<HTMLElement>(null);
  const logo = useRef<HTMLHeadingElement>(null);
  const navigation = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (compact) return;
    const bar = header.current;
    const title = logo.current;
    const nav = navigation.current;
    if (!bar || !title || !nav) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let distance = 0;
    let previous = -1;

    // Keep the expanded layout in flow. Clip only the visible header so
    // collapsing it never changes the document height or the scroll offset.
    const scroll = () => {
      const progress = motion.matches
        ? Number(window.scrollY > 0)
        : Math.min(1, Math.max(0, window.scrollY / distance));
      if (progress === previous) return;
      previous = progress;
      bar.style.setProperty("--scroll-progress", String(progress));
    };

    const measure = () => {
      const css = getComputedStyle(bar);
      const compact = parseFloat(css.getPropertyValue("--compact-height"));
      const width = parseFloat(css.getPropertyValue("--compact-width"));
      distance = Math.max(1, bar.offsetHeight - compact);
      bar.style.setProperty("--distance", distance + "px");
      bar.style.setProperty("--shrink", String(1 - width / title.offsetWidth));
      for (const element of [title, nav]) {
        const center = element.offsetTop + element.offsetHeight / 2;
        element.style.setProperty("--rise", center - compact / 2 + "px");
      }
      previous = -1;
      scroll();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(title);
    window.addEventListener("scroll", scroll, { passive: true });
    motion.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", measure);
    };
  }, [compact]);

  return (
    <header
      ref={header}
      className={styles.header}
      data-compact={compact || undefined}
    >
      <div className={styles.inner}>
        <h1 ref={logo}>
          <button type="button" onClick={onReturn} title={ja.backToTop}>
            <img src={titleImage} alt={ja.siteName} width="1200" height="200" />
            <span className="sr">{ja.backToTop}</span>
          </button>
        </h1>
        {!compact && (
          <p>
            {ja.subtitle.map((phrase) => (
              <span key={phrase}>{phrase}</span>
            ))}
          </p>
        )}
        {/* Enable these destinations when P03 and P04 are available. */}
        <nav ref={navigation}>
          <button type="button" aria-disabled="true" title={ja.favorites}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21 3.7 12.6C-2 6.6 6.3 -1.1 12 5.8 17.7 -1.1 26 6.6 20.3 12.6Z" />
            </svg>
            <span>{ja.favorites}</span>
          </button>
          <button type="button" aria-disabled="true" title={ja.information}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 11v5m0-9v.3" />
            </svg>
            <span>{ja.information}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
