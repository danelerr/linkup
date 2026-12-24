import type { Metadata } from "next";
import Link from "next/link";
import { BrandDeck } from "@/components/brand-deck";
import { HowItWorks, HowItWorksLink } from "@/components/how-it-works";
import { SiteShell } from "@/components/site-shell";
import { Torn } from "@/components/torn";
import { buttonClass, fieldLinkClass, textLinkClass } from "@/components/ui/button";
import { containerClass } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Acerca de LinkUp",
  description:
    "Qué es LinkUp, cómo funciona y cómo revisamos cada oportunidad para jóvenes en Bolivia.",
  alternates: { canonical: "/acerca" },
};

/** What LinkUp is (D-035), in the words a first-time visitor needs. */
export default function AboutPage() {
  return (
    <SiteShell field="var(--color-mint)" closing="tip" bleed>
      <section className="grain bg-mint pb-16 sm:pb-24">
        <div
          className={`${containerClass} grid items-center gap-12 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_320px]`}
        >
          <div className="max-w-[640px]">
            <h1 className="text-[2.5rem] leading-[1.03] font-bold tracking-[-0.03em] text-balance sm:text-6xl">
              Acerca de LinkUp
            </h1>
            <p className="mt-6 text-lg leading-8 text-body sm:text-xl sm:leading-9">
              LinkUp junta en un solo lugar las becas, cursos, intercambios,
              voluntariados, concursos, pasantías y primeros empleos abiertos
              para jóvenes en Bolivia. Cada oportunidad está revisada y tiene su
              fecha de cierre a la vista.
            </p>
            <p className="mt-4 text-lg leading-8 text-body sm:text-xl sm:leading-9">
              Buscar es gratis y no pide cuenta. Con una cuenta guardas lo que te
              interesa, recibes alertas y sigues cada postulación hasta el
              resultado.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link className={buttonClass()} href="/">
                Ver oportunidades
              </Link>
              <Link className={fieldLinkClass} href="/para-ti">
                Qué hay en Para ti
              </Link>
              <a
                className={fieldLinkClass}
                href="https://www.instagram.com/linkup.bo/"
                target="_blank"
                rel="noreferrer"
              >
                Síguenos en Instagram
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
            </div>
          </div>
          <BrandDeck className="max-w-[300px] justify-self-center max-lg:hidden" />
        </div>
      </section>

      <HowItWorks
        edge="var(--color-mint)"
        action={
          <HowItWorksLink href="/">Buscar mi próxima oportunidad</HowItWorksLink>
        }
      />

      <section className="relative pt-20 pb-24 sm:pt-28 sm:pb-32">
        <Torn color="var(--color-navy)" shift={-60} />
        <div className={`${containerClass} grid gap-x-7 gap-y-10 md:grid-cols-2`}>
          <article className="taped -rotate-[0.6deg] rounded-panel bg-paper p-7 pt-9 shadow-paper [--tape-r:-3deg] [--tape-x:26%] sm:p-9 sm:pt-10">
            <h2 className="text-2xl font-bold tracking-[-0.02em]">
              Por qué confiar
            </h2>
            <p className="mt-3 text-base leading-7 text-body">
              Mostramos de dónde viene cada oportunidad y cuándo la revisamos. Lo
              que ya cerró deja de aparecer. Si algo está mal, cualquiera puede
              avisarnos y lo corregimos.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                className={buttonClass({ variant: "secondary" })}
                href="/confianza"
              >
                Cómo verificamos
              </Link>
              <Link
                className={textLinkClass}
                href="/agregar?tipo=correccion"
              >
                Avisar un error
              </Link>
            </div>
          </article>
          <article className="taped rotate-[0.7deg] rounded-panel bg-sun p-7 pt-9 shadow-paper [--tape-color:rgb(255_255_255/0.7)] [--tape-r:3deg] [--tape-x:66%] sm:p-9 sm:pt-10">
            <h2 className="text-2xl font-bold tracking-[-0.02em]">
              Para organizaciones
            </h2>
            <p className="mt-3 text-base leading-7 text-ink">
              Fundaciones, universidades, empresas, startups y colectivos
              publican aquí lo que tienen para jóvenes. Publicar es gratis y lo
              revisamos antes de mostrarlo.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link className={buttonClass()} href="/agregar">
                Publicar una oportunidad
              </Link>
              <Link className="font-bold text-ink underline-offset-4 hover:underline" href="/organizaciones">
                Ver quiénes publican
              </Link>
            </div>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
