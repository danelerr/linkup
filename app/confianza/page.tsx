import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/detail";
import { SiteShell } from "@/components/site-shell";
import { textLinkClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Cómo verificamos",
  description:
    "Cómo LinkUp revisa fuentes, vigencia y procedencia de organizaciones y oportunidades.",
  alternates: { canonical: "/confianza" },
};

const checks = [
  {
    title: "La fuente",
    text: "Buscamos una página oficial, publicación atribuible o envío de una organización identificada.",
  },
  {
    title: "La vigencia",
    text: "Comprobamos si la oportunidad sigue abierta y mostramos la fecha de la última revisión.",
  },
  {
    title: "La procedencia",
    text: "Distinguimos lo importado, lo enviado por la comunidad y lo declarado por la organización.",
  },
  {
    title: "La intervención",
    text: "Solo usamos “Gestionada por LinkUp” cuando revisamos la oportunidad y operamos la postulación.",
  },
];

export default function TrustPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-[760px] pt-4 pb-24 sm:pt-8">
        <BackLink href="/">Volver</BackLink>
        <PageHeader
          className="mt-4"
          title="Cómo verificamos"
          description="Mostramos de dónde viene cada dato y cuándo lo revisamos. No afirmamos que una organización sea segura, rentable o un buen lugar para trabajar."
        />
        {/* What we check, ticked by hand on a sheet of the notebook. */}
        <ol className="taped mt-12 grid gap-7 rounded-panel bg-paper p-7 pt-9 shadow-paper [--tape-r:-3deg] [--tape-x:24%] sm:p-9 sm:pt-10">
          {checks.map(({ title, text }) => (
            <li key={title} className="grid grid-cols-[36px_1fr] gap-x-4">
              <svg
                viewBox="0 0 36 36"
                className="mt-0.5 size-9 text-teal"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 19c4 3 6 6 8 10 4-9 10-17 17-23" />
              </svg>
              <div>
                <h2 className="text-xl font-bold tracking-[-0.02em]">
                  {title}
                </h2>
                <p className="mt-1.5 text-base leading-7 text-body">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <section className="mt-10 max-w-[560px] -rotate-[0.8deg] rounded-panel bg-sun p-6 shadow-paper sm:p-7">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Fichas de ejemplo
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-ink">
            Las fichas marcadas como de ejemplo no son oportunidades reales.
            Todo lo demás pasa por revisión humana y muestra su fuente y fecha
            de comprobación. Aun así, una oportunidad puede cerrar después de
            revisarla.
          </p>
        </section>
        <p className="mt-8 text-[15px] text-body">
          ¿Viste un dato incorrecto?{" "}
          <Link className={textLinkClass} href="/agregar?tipo=correccion">
            Envíanos una corrección con su fuente.
          </Link>
        </p>
      </article>
    </SiteShell>
  );
}
