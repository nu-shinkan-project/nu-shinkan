import { useLayoutEffect, useRef, type ReactNode } from "react";
import { CompactHeader } from "@repo/ui/CompactHeader";
import titleImage from "@repo/ui/brand/gen-title.svg";
import { text } from "@/text";
import styles from "./MainHeader.module.css";

export function MainHeader({
  compact,
  onReturn,
}: {
  compact: boolean;
  onReturn: () => void;
}) {
  const brand = (
    <button
      type="button"
      className={compact ? styles.compactBrand : undefined}
      onClick={onReturn}
      title={text.backToTop}
    >
      <img src={titleImage} alt={text.siteName} width="1200" height="200" />
      <span className="sr">{text.backToTop}</span>
    </button>
  );

  return compact ? (
    <CompactHeader brand={brand} actions={<HeaderActions compact />} />
  ) : (
    <ExpandedHeader brand={brand} />
  );
}

function ExpandedHeader({ brand }: { brand: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const logo = useRef<HTMLHeadingElement>(null);
  const navigation = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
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
  }, []);

  return (
    <header ref={header} className={styles.header}>
      <div className={styles.inner}>
        <h1 ref={logo}>{brand}</h1>
        <p>
          {text.subtitle.map((phrase) => (
            <span key={phrase}>{phrase}</span>
          ))}
        </p>
        <nav ref={navigation}>
          <HeaderActions />
        </nav>
      </div>
    </header>
  );
}

function HeaderActions({ compact = false }: { compact?: boolean }) {
  const buttonClass = compact ? styles.compactAction : undefined;
  const labelClass = compact ? "sr" : undefined;

  // Enable these destinations when P03 and P04 are available.
  return (
    <>
      <button
        type="button"
        className={buttonClass}
        aria-disabled="true"
        title={text.favorites}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21 3.7 12.6C-2 6.6 6.3 -1.1 12 5.8 17.7 -1.1 26 6.6 20.3 12.6Z" />
        </svg>
        <span className={labelClass}>{text.favorites}</span>
      </button>
      <button
        type="button"
        className={buttonClass}
        aria-disabled="true"
        title={text.information}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v5m0-9v.3" />
        </svg>
        <span className={labelClass}>{text.information}</span>
      </button>
    </>
  );
}
