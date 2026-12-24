import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { dateParts, daysBetween } from "@/lib/dates";
import type { KindKey } from "@/lib/kinds";
import styles from "./calendar-leaf.module.css";

/**
 * The day something closes, as a leaf torn from a desk calendar
 * (docs/marca.md). The strip takes the color of the kind, or red when it
 * closes this week. It is a picture of the date: the text next to it, or
 * `sr-only` words where there is none, must say it too.
 */
export function CalendarLeaf({
  closesAt,
  today,
  kind,
  size = "md",
  className,
}: {
  closesAt?: string;
  today: string;
  kind: KindKey;
  size?: "md" | "lg";
  className?: string;
}) {
  const days = closesAt ? daysBetween(today, closesAt) : null;
  const parts = closesAt ? dateParts(closesAt) : null;
  const closed = days !== null && days < 0;
  const soon = days !== null && days >= 0 && days <= 7;
  // More than ten months away, "enero" alone would be read as the next one.
  const month =
    parts && days !== null && days > 300
      ? `${parts.month.slice(0, 3)} ${parts.year}`
      : parts?.month;
  return (
    <span
      className={cx(styles.leaf, size === "lg" && styles.lg, className)}
      style={
        {
          "--strip": closed
            ? "var(--color-muted)"
            : soon
              ? "var(--color-hot)"
              : kind === "beca"
                ? "var(--color-sun)"
                : `var(--color-${kind})`,
          "--strip-ink":
            kind === "beca" && !soon && !closed
              ? "var(--color-navy)"
              : "var(--color-white)",
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <span className={styles.strip}>{month ?? "sin fecha"}</span>
      <span className={styles.day}>
        {parts ? (
          parts.day
        ) : (
          <svg viewBox="0 0 60 30" className={styles.always} fill="none">
            <path d="M30 15C24 5 17 3 12 5 4 8 4 22 12 25c6 2 12-2 18-10S42 3 48 5c8 3 8 17 0 20-6 2-12-1-18-10Z" />
          </svg>
        )}
      </span>
      {closed && (
        <svg viewBox="0 0 60 60" className={styles.crossed} fill="none">
          <path d="M8 50C22 36 38 22 53 9M9 11c14 12 28 25 43 39" />
        </svg>
      )}
    </span>
  );
}
