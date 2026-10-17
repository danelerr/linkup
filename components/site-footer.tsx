import Link from "next/link";
import { Brand } from "@/components/brand";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

export function SiteFooter({ actionBar = false }: { actionBar?: boolean }) {
  return (
    <footer
      data-site-footer
      className={cx(
        "bg-navy",
        // Room for the bar fixed to the bottom on phones, inside the navy so
        // the footer still reaches the bottom edge.
        actionBar &&
          "max-lg:pb-[calc(3.5rem_+_1px_+_max(0.75rem,env(safe-area-inset-bottom)))]",
      )}
    >
      <div
        className={cx(
          containerClass,
          "flex flex-wrap items-center justify-between gap-x-8 gap-y-5 py-8",
        )}
      >
        <Brand tone="dark" />
        <nav
          className="flex gap-5 text-[13px] text-on-navy-muted"
          aria-label="Información"
        >
          <Link className="hover:text-white hover:underline" href="/confianza">
            Cómo verificamos
          </Link>
          <Link className="hover:text-white hover:underline" href="/agregar">
            Publicar una oportunidad
          </Link>
        </nav>
      </div>
    </footer>
  );
}
