import type { ReactNode } from "react";
import { SiteFooter, type Closing } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StickerDefs } from "@/components/stickers";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

/**
 * Public page frame: header, main content and footer, on the grid paper of
 * a school notebook (docs/marca.md).
 */
export function SiteShell({
  children,
  className,
  actionBar = false,
  field,
  bleed = false,
  edge = "var(--color-canvas)",
  closing = "missing",
}: {
  children: ReactNode;
  className?: string;
  /** The page shows OpportunityActions, fixed to the bottom on phones. */
  actionBar?: boolean;
  /** CSS color of the field the page opens on, continued by the header. */
  field?: string;
  /** Sections span the full width and center their own content. */
  bleed?: boolean;
  /** CSS color of the last section, torn over the footer. */
  edge?: string;
  /** The question the footer asks after this page; null while applying. */
  closing?: Closing | null;
}) {
  return (
    <div className="grid-paper flex min-h-dvh flex-col bg-canvas">
      <StickerDefs />
      <SiteHeader field={field} />
      <main
        id="main-content"
        className={cx(!bleed && containerClass, "flex-1", className)}
      >
        {children}
      </main>
      <SiteFooter actionBar={actionBar} edge={edge} closing={closing} />
    </div>
  );
}
