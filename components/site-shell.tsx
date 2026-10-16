import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

/** Public page frame: header, centered main content and footer. */
export function SiteShell({
  children,
  className,
  actionBar = false,
}: {
  children: ReactNode;
  className?: string;
  /** The page shows OpportunityActions, fixed to the bottom on phones. */
  actionBar?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SiteHeader />
      <main
        id="main-content"
        className={cx(containerClass, "flex-1", className)}
      >
        {children}
      </main>
      <SiteFooter actionBar={actionBar} />
    </div>
  );
}
