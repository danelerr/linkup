import { cx } from "@/lib/cx";

/**
 * Where one sheet ends and the next begins (docs/marca.md): the color of the
 * sheet above hangs, torn, over the section it is placed in. That section has
 * to be `relative`.
 */
export function Torn({
  color,
  shift = 0,
  className,
}: {
  /** CSS color of the sheet above. */
  color: string;
  /** Moves the tear sideways, so two edges on a page are not the same. */
  shift?: number;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "pointer-events-none absolute inset-x-0 -top-px z-1 drop-shadow-[0_2px_1px_rgb(15_49_81/0.18)]",
        className,
      )}
      aria-hidden="true"
    >
      <div
        className="torn-edge"
        style={{ "--torn": color, "--torn-x": `${shift}px` } as React.CSSProperties}
      />
    </div>
  );
}
