import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const tones = {
  success: "bg-success-soft text-success",
  neutral: "bg-surface text-body",
  info: "bg-action/10 text-action",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export type BadgeTone = keyof typeof tones;

/** Compact state pill (docs/marca.md: pills only for filters or short states). */
export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex min-h-6 shrink-0 items-center gap-1 rounded-full px-2 font-meta text-xs font-semibold tracking-[0.02em] whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
