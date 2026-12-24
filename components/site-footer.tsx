import Link from "next/link";
import { Brand } from "@/components/brand";
import { Torn } from "@/components/torn";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

const instagram = "https://www.instagram.com/linkup.bo/";

/**
 * The question that closes each public page, with the one thing to do about it
 * (D-040). Each page asks what makes sense after reading it.
 */
const closings = {
  missing: {
    question: "¿Viste una convocatoria que no está aquí?",
    action: "Mándanosla",
    href: "/agregar",
  },
  tip: {
    question: "¿Sabes de una beca que está por cerrar?",
    action: "Cuéntanos cuál",
    href: "/agregar",
  },
  other: {
    question: "¿Esta no es para ti?",
    action: "Mira qué más está abierto",
    href: "/",
  },
  search: {
    question: "¿Y tú, qué estás buscando?",
    action: "Mira lo que está abierto",
    href: "/",
  },
};

export type Closing = keyof typeof closings;

export function SiteFooter({
  actionBar = false,
  closing,
  edge,
}: {
  actionBar?: boolean;
  /** The question a public page ends with; without it, only the links. */
  closing?: Closing | null;
  /** CSS color of the last sheet of the page, torn over the footer. */
  edge?: string;
}) {
  const last = closing && closings[closing];
  return (
    <footer
      data-site-footer
      className={cx(
        "relative bg-navy",
        // Room for the bar fixed to the bottom on phones, inside the navy so
        // the footer still reaches the bottom edge.
        actionBar &&
          "max-lg:pb-[calc(3.5rem_+_1px_+_max(0.75rem,env(safe-area-inset-bottom)))]",
      )}
    >
      {edge && <Torn color={edge} shift={-140} />}
      {last && (
        <div className={cx(containerClass, "pt-20 pb-6 sm:pt-28 sm:pb-10")}>
          <p className="max-w-[18ch] font-display text-[2.25rem] leading-[1.04] font-bold tracking-[-0.03em] text-balance text-white sm:text-6xl">
            {last.question}
          </p>
          <Link
            className="mt-7 inline-flex min-h-13 items-center rounded-full bg-sun px-7 text-[17px] font-black text-ink transition-transform hover:-rotate-2 motion-reduce:hover:rotate-0 sm:mt-9"
            href={last.href}
          >
            {last.action}
          </Link>
        </div>
      )}
      <div
        className={cx(
          containerClass,
          "flex flex-wrap items-center justify-between gap-x-8 gap-y-5 py-8",
          last && "pt-10",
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
