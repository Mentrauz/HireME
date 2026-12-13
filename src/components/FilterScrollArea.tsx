import type { ReactNode } from "react";
import styles from "./filter-scroll-area.module.css";

/** A keyboard-focusable native scroll region sized for ten filter rows. */
export function FilterScrollArea({ label, children }: { label: string; children: ReactNode }) {
  return <div className={styles.area} data-lenis-prevent role="region" aria-label={label} tabIndex={0}>{children}</div>;
}
