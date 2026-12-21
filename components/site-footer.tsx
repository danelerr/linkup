import Link from "next/link";
import { Brand } from "@/components/brand";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

const instagram = "https://www.instagram.com/linkup.bo/";

export function SiteFooter({
  actionBar = false,
  signature = false,
}: {
  actionBar?: boolean;
  /** Close the public pages with the brand's own line. */
  signature?: boolean;
}) {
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
      {signature && (
        <div className={cx(containerClass, "pt-14 sm:pt-20")}>
          <p className="max-w-[17ch] font-display text-[2.25rem] leading-[1.04] font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Tu próxima oportunidad puede estar a un{" "}
            <span className="whitespace-nowrap">
              Link<span className="text-cyan">Up</span>
            </span>{" "}
            de distancia.
          </p>
        </div>
      )}
      <div
        className={cx(
          containerClass,
          "flex flex-wrap items-center justify-between gap-x-8 gap-y-5 py-8",
          signature && "pt-10",
        )}
      >
        <Brand tone="dark" />
        <nav
          className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-on-navy-muted"
          aria-label="Información"
        >
          <Link className="hover:text-white hover:underline" href="/acerca">
            Acerca de LinkUp
          </Link>
          <Link
            className="hover:text-white hover:underline"
            href="/organizaciones"
          >
            Organizaciones
          </Link>
          <Link className="hover:text-white hover:underline" href="/confianza">
            Cómo verificamos
          </Link>
          <Link className="hover:text-white hover:underline" href="/agregar">
            Publicar una oportunidad
          </Link>
          <a
            className="hover:text-white hover:underline"
            href={instagram}
            target="_blank"
            rel="noreferrer"
          >
            Instagram
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
