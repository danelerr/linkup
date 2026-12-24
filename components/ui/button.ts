import { cx } from "@/lib/cx";

const variants = {
  // Navy pill, like "Ingresar" and "Publicar una oportunidad" (D-033).
  primary:
    "border-navy bg-navy text-white hover:border-ink-hover hover:bg-ink-hover active:border-ink-active active:bg-ink-active",
  secondary:
    "border-transparent bg-surface text-ink hover:bg-line",
  quiet: "border-transparent text-body hover:bg-surface hover:text-ink",
  danger: "border-transparent bg-danger-soft text-danger hover:bg-danger/15",
  destructive: "border-danger bg-danger text-white hover:bg-danger/90",
  success: "border-transparent bg-success-soft text-success",
  inert: "pointer-events-none border-transparent bg-disabled text-muted",
};

const sizes = {
  lg: "min-h-14 px-6 text-[17px]",
  md: "min-h-11 px-5 text-[15px]",
  sm: "min-h-9 px-4 text-sm",
  icon: "size-11 shrink-0",
};

/** Button styles for <button>, <a> and <Link> (docs/marca.md). */
export function buttonClass({
  variant = "primary",
  size = "md",
  block = false,
  className,
}: {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  block?: boolean;
  className?: string;
} = {}) {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-full border font-bold whitespace-nowrap transition-colors duration-150",
    "disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-muted",
    variants[variant],
    sizes[size],
    block && "w-full",
    className,
  );
}

/** Inline text action: blue, underlined on hover and focus. */
export const textLinkClass =
  "font-medium text-action underline-offset-4 hover:underline focus-visible:underline disabled:text-muted disabled:no-underline";

/** A text link on a color field, where the action color is too pale to read. */
export const fieldLinkClass =
  "font-bold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink focus-visible:decoration-ink";
