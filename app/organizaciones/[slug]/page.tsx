import type { Metadata } from "next";
import { ArrowUpRight, Bell } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BackLink,
  FactList,
  Notice,
  Paragraphs,
  SourceStamp,
} from "@/components/detail";
import {
  OpportunityCard,
  OpportunityCards,
} from "@/components/opportunity-card";
import { SiteShell } from "@/components/site-shell";
import { Torn } from "@/components/torn";
import { textLinkClass } from "@/components/ui/button";
import { containerClass, EmptyState } from "@/components/ui/layout";
import { StartupLogo } from "@/components/ui/startup-logo";
import { cx } from "@/lib/cx";
import { safeRelativeReturnPath } from "@/lib/navigation";
import {
  opportunitiesForOrganization,
  organizationBySlug,
} from "@/lib/catalog";
import { todayIso } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const organization = await organizationBySlug(slug);
  if (!organization) return {};
  return {
    title: organization.name,
    description: organization.shortDescription,
    alternates: { canonical: `/organizaciones/${organization.slug}` },
  };
}

export default async function OrganizationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { slug } = await params;
  const organization = await organizationBySlug(slug);
  if (!organization) notFound();
  const openings =
    organization.status === "published"
      ? await opportunitiesForOrganization(organization.slug)
      : [];
  const from = safeRelativeReturnPath((await searchParams).from);
  const today = todayIso();
  const alertHref = `/para-ti/alertas?q=${encodeURIComponent(organization.name)}`;

  const facts = [
    { label: "Ubicación", value: organization.city },
    { label: "Tema", value: organization.industry },
    { label: "Equipo", value: organization.teamSize },
    { label: "Etapa", value: organization.stage },
    { label: "Modalidad", value: organization.remotePolicy },
    {
      label: "Fundación",
      value: organization.foundedYear > 0 ? String(organization.foundedYear) : "",
    },
  ].filter((fact) => fact.value);

  return (
    <SiteShell field="var(--color-sun)" bleed>
      <article>
        <header className="grain bg-sun pt-3 pb-14 sm:pt-6 sm:pb-20">
          <div className={containerClass}>
            <BackLink href={from} className="text-body">
              Volver
            </BackLink>
            <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:gap-8 lg:mt-8">
              {/* White under it: some monogram tones are see-through. */}
              <span className="size-24 shrink-0 rounded-panel bg-paper shadow-paper">
                <StartupLogo
                  monogram={organization.monogram}
                  logoUrl={organization.logoUrl}
                  size={96}
                />
              </span>
              <div className="min-w-0">
                <h1 className="max-w-[18ch] text-[2.625rem] leading-[1] font-bold tracking-[-0.035em] text-balance sm:text-[4rem]">
                  {organization.name}
                </h1>
                <p className="mt-4 max-w-[56ch] text-lg leading-8 text-ink sm:text-[1.3125rem] sm:leading-9">
                  {organization.shortDescription}
                </p>
                {organization.websiteUrl && (
                  <a
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-paper px-6 text-base font-bold text-ink transition-transform hover:-rotate-1 motion-reduce:hover:rotate-0"
                    href={organization.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visitar sitio web
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">(se abre en otra pestaña)</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="relative">
          <Torn color="var(--color-sun)" shift={-150} />
          <div className={cx(containerClass, "grid gap-16 pt-16 pb-28 sm:pt-20 lg:gap-24")}>
            {(organization.status === "closed" || organization.isDemo) && (
              <div className="grid gap-4">
                {organization.status === "closed" && (
                  <Notice tone="warning">
                    Este registro está cerrado y no aparece en el directorio
                    activo.
                  </Notice>
                )}
                {organization.isDemo && (
                  <Notice title="Organización de ejemplo">
                    No es una organización real.
                  </Notice>
                )}
              </div>
            )}

            <section aria-labelledby="openings-title">
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h2
                  id="openings-title"
                  className="text-[1.75rem] leading-tight font-bold tracking-[-0.025em] sm:text-4xl"
                >
                  Lo que tiene abierto
                </h2>
                {openings.length > 0 && (
                  <Link
                    className="inline-flex min-h-11 items-center gap-1.5 font-bold text-action hover:underline"
                    href={alertHref}
                  >
                    <Bell className="size-4" aria-hidden="true" />
                    Avisarme de lo próximo
                  </Link>
                )}
              </div>
              {openings.length ? (
                <OpportunityCards
                  className={cx("mt-5", openings.length === 1 && "max-w-[760px]")}
                >
                  {openings.map((opportunity, index) => (
                    <OpportunityCard
                      key={opportunity.id}
                      opportunity={opportunity}
                      href={`/oportunidades/${opportunity.slug}?from=${encodeURIComponent(from)}`}
                      today={today}
                      index={index}
                    />
                  ))}
                </OpportunityCards>
              ) : (
                <EmptyState
                  className="mt-6"
                  title="No tiene nada abierto ahora"
                  actions={
                    <Link
                      className={cx(
                        textLinkClass,
                        "inline-flex items-center gap-1.5",
                      )}
                      href={alertHref}
                    >
                      <Bell className="size-4" aria-hidden="true" />
                      Avisarme cuando publique algo
                    </Link>
                  }
                />
              )}
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_372px] lg:gap-10">
              <section className="rounded-panel bg-paper p-6 shadow-paper sm:p-10">
                <h2 className="text-[1.75rem] leading-tight font-bold tracking-[-0.025em]">
                  Sobre {organization.name}
                </h2>
                <div className="mt-3 text-[17px] leading-7.5 text-body">
                  <Paragraphs text={organization.description} />
                </div>
              </section>
              <aside
                className="rounded-panel bg-paper p-6 shadow-paper sm:p-7"
                aria-label="Datos de la organización"
              >
                <FactList className="grid-cols-2" facts={facts} />
                <SourceStamp
                  className="mt-6 border-t border-line pt-6"
                  label={organization.sourceLabel}
                  verifiedAt={organization.verifiedAt}
                  sourceUrl={organization.sourceUrl}
                  verb="Revisada"
                  today={today}
                />
                <div className="mt-6 grid gap-1 border-t border-line pt-4 text-[15px]">
                  <Link
                    className={cx(textLinkClass, "inline-flex min-h-11 items-center")}
                    href={`/agregar?tipo=reclamo&startup=${organization.slug}`}
                  >
                    ¿Representas a {organization.name}?
                  </Link>
                  <Link
                    className={cx(textLinkClass, "inline-flex min-h-11 items-center")}
                    href={`/agregar?tipo=correccion&startup=${organization.slug}`}
                  >
                    ¿Algo está mal? Avísanos
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
