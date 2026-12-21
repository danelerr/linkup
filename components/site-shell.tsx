import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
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
  tone = "canvas",
  bleed = false,
}: {
  children: ReactNode;
  className?: string;
  /** The page shows OpportunityActions, fixed to the bottom on phones. */
  actionBar?: boolean;
  /** "mint" when the page opens on the mint field, as the home page does. */
  tone?: "canvas" | "mint";
  /** Sections span the full width and center their own content. */
  bleed?: boolean;
}) {
  return (
    <div className="grid-paper flex min-h-dvh flex-col bg-canvas">
      <StickerDefs />
      <div className="grain" aria-hidden="true" />
      <SiteHeader tone={tone} />
      <main
        id="main-content"
        className={cx(!bleed && containerClass, "flex-1", className)}
      >
        {children}
      </main>
      <SiteFooter actionBar={actionBar} signature />
    </div>
  );
}
