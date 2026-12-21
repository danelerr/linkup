import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// Pen arrows, drawn by hand. Each starts where the words end.
const arrows = {
  /** Sweeps right and climbs. */
  up: {
    box: "0 0 70 44",
    line: "M4 36c20 6 44 0 58-26",
    head: "M47 14 63 8l3 17",
  },
  /** Sweeps right and drops. */
  down: {
    box: "0 0 70 44",
    line: "M4 8c20-6 44 0 58 26",
    head: "M46 30l17 6 3-17",
  },
  /** Drops straight below the words. */
  below: {
    box: "0 0 44 56",
    line: "M26 4c-8 14 6 24-2 44",
    head: "M13 38l11 12 12-11",
  },
} as const;

/**
 * A short handwritten note with a pen arrow (docs/marca.md): it points at
 * something and says what to do with it. Decoration for sighted readers; the
 * thing it points at carries its own label.
 */
export function HandNote({
  children,
  arrow,
  className,
}: {
  children: ReactNode;
  arrow: keyof typeof arrows;
  className?: string;
}) {
  const shape = arrows[arrow];
  return (
    <span
      className={cx(
        "hand pointer-events-none inline-flex text-[19px] text-ink select-none",
        arrow === "below" ? "flex-col items-center gap-1" : "items-center gap-1.5",
        className,
      )}
      aria-hidden="true"
    >
      <span>{children}</span>
      <svg
        viewBox={shape.box}
        className={arrow === "below" ? "h-[52px] w-auto" : "w-[58px] shrink-0"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={shape.line} />
        <path d={shape.head} />
      </svg>
    </span>
  );
}
