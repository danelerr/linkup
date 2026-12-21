import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BackLink,
  BulletList,
  DetailSection,
  FactList,
  Notice,
  Paragraphs,
  SourceStamp,
  type Fact,
} from "@/components/detail";
import {
  OpportunityCard,
  OpportunityCards,
} from "@/components/opportunity-card";
import { OpportunityActions } from "@/components/opportunity-actions";
import { Sticker } from "@/components/stickers";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { textLinkClass } from "@/components/ui/button";
import { StartupLogo } from "@/components/ui/startup-logo";
import { safeRelativeReturnPath } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/session";
import {
  formatShortDate,
  isOpportunityOpen,
  opportunitiesForOrganization,
  opportunityBySlug,
  organizationForOpportunity,
  similarOpportunities,
} from "@/lib/catalog";
import { closingLabel, todayIso } from "@/lib/dates";
import { cx } from "@/lib/cx";
import { kindOf } from "@/lib/kinds";
import { ageText, deadlineGroup, placeText } from "@/lib/sentence";
import {
  isOpportunitySaved,
  listApplications,
  syncUser,
} from "@/lib/user-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const opportunity = await opportunityBySlug(slug);
  if (!opportunity) return {};
  const organization = await organizationForOpportunity(opportunity);
  return {
    title: `${opportunity.title} en ${organization?.name ?? "una organización"}`,
    description: opportunity.summary,
    alternates: { canonical: `/oportunidades/${opportunity.slug}` },
  };
}

export default async function OpportunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    guardar?: string;
    registrar?: string;
    from?: string;
  }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const opportunity = await opportunityBySlug(slug);
  if (!opportunity) notFound();
  const organization = await organizationForOpportunity(opportunity);
  if (!organization) notFound();
  const user = await getCurrentUser();
  if (user) await syncUser(user);
  const [initiallySaved, userApplications] = user
    ? await Promise.all([
        isOpportunitySaved(user.userId, opportunity.slug),
        listApplications(user.userId),
      ])
    : [false, []];
  const initiallyRecorded = userApplications.some(
    (application) => application.opportunitySlug === opportunity.slug,
  );
  const from = safeRelativeReturnPath(query.from);
  const today = todayIso();
  const open =
    isOpportunityOpen(opportunity) && organization.status === "published";
  const closing = closingLabel(opportunity.closesAt, today);
  const startupHref = `/organizaciones/${organization.slug}?from=${encodeURIComponent(from)}`;
  const siblings = (
    await opportunitiesForOrganization(organization.slug)
  ).filter((item) => item.slug !== opportunity.slug);
  const similar = await similarOpportunities(opportunity);
  const kind = kindOf(opportunity.type);
  const place = placeText(opportunity);
  const ages = ageText(opportunity);
  const week = deadlineGroup(opportunity.closesAt, today) === "week";

  const facts: Fact[] = [
    { label: "Compensación", value: opportunity.compensation },
    {
      label: "Cierre",
      value: closing?.text ?? "Sin fecha de cierre",
      detail:
        opportunity.closesAt && !closing?.closed
          ? formatShortDate(opportunity.closesAt)
          : undefined,
      tone: open && closing?.urgent ? "warning" : undefined,
    },
    {
      label: "Modalidad",
      value: opportunity.modality,
      detail:
        opportunity.location && opportunity.location !== opportunity.modality
          ? opportunity.location
          : undefined,
    },
    { label: "Dedicación", value: opportunity.dedication },
    ...(opportunity.level
      ? [{ label: "Nivel", value: opportunity.level }]
      : []),
    ...(opportunity.area ? [{ label: "Área", value: opportunity.area }] : []),
    ...(opportunity.countriesAccepted
      ? [{ label: "Desde dónde", value: opportunity.countriesAccepted }]
      : []),
  ];
  const source = (
    <>
      <SourceStamp
        label={opportunity.sourceLabel}
        verifiedAt={opportunity.verifiedAt}
        sourceUrl={opportunity.sourceUrl}
        today={today}
      />
      <Link
        className={`${textLinkClass} mt-3 inline-block text-[13px]`}
        href={`/agregar?tipo=correccion&startup=${organization.slug}`}
      >
        ¿Algo está mal? Corrígelo
      </Link>
    </>
  );

  return (
    <SiteShell actionBar>
      <article className="pt-4 pb-20 sm:pt-8 lg:pb-24">
        <BackLink href={from}>Volver</BackLink>

        <div className="mt-4 grid gap-10 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
          <div className="max-w-[680px] min-w-0">
            {/* The header is a card in its kind's color, with its sticker. */}
            <header
              className="taped rounded-panel p-6 pt-8 shadow-paper [--tape-r:-3deg] [--tape-x:24%] sm:p-8 sm:pt-9"
              style={{ background: `var(--color-${kind.key}-tint)` }}
            >
              <Sticker
                kind={kind.key}
                className="absolute -top-7 -right-3 size-20 rotate-[10deg] drop-shadow-[0_3px_0_rgb(15_49_81/0.16)] sm:size-24"
              />
              <Link
                className="group inline-flex items-center gap-2.5 pr-16"
                href={startupHref}
              >
                <StartupLogo
                  monogram={organization.monogram}
                  logoUrl={organization.logoUrl}
                  size={32}
                />
                <span className="font-bold text-ink transition-colors group-hover:text-action">
                  {organization.name}
                </span>
              </Link>
              <h1 className="mt-4 text-[2.25rem] leading-[1.04] font-bold tracking-[-0.03em] text-balance sm:text-[3rem]">
                {opportunity.title}
              </h1>
              <p className="mt-3 text-[17px] leading-7 text-body">
                {opportunity.summary}
              </p>
              {/* The same sentence as on its card. */}
              <p className="mt-4 text-[17px] leading-7 text-body">
                Es{" "}
                <b
                  className="font-black"
                  style={{ color: `var(--color-${kind.key})` }}
                >
                  {kind.article}
                </b>
                {place && ` ${place}`}.{ages && ` ${ages}.`}
                {opportunity.compensationType === "Pagada" && " Es pagada."}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                <span
                  className={cx(
                    "stamp",
                    !open
                      ? "text-muted"
                      : week
                        ? "text-hot"
                        : "text-ink/80",
                  )}
                >
                  {closing?.text ?? "Sin fecha de cierre"}
                </span>
                {opportunity.managedByLinkUp && (
                  <Badge tone="info">Gestionada por LinkUp</Badge>
                )}
              </div>
            </header>

            {!open && (
              <Notice tone="warning" className="mt-6">
                {closing?.closed
                  ? `Esta oportunidad cerró el ${formatShortDate(opportunity.closesAt!)}.`
                  : "Esta oportunidad ya no recibe postulaciones."}{" "}
                Puedes guardarla o revisar las similares más abajo.
              </Notice>
            )}
            {opportunity.isDemo && (
              <Notice title="Oportunidad de ejemplo" className="mt-6">
                No es real. No envíes datos personales.
              </Notice>
            )}

            <FactList
              facts={facts}
              className="mt-7 grid-cols-2 rounded-panel bg-paper p-4 sm:p-5 lg:hidden"
            />

            <div className="mt-10 grid gap-10">
              <DetailSection title="La oportunidad">
                <Paragraphs text={opportunity.description} />
              </DetailSection>
              {opportunity.responsibilities.length > 0 && (
                <DetailSection title="Qué harías">
                  <BulletList items={opportunity.responsibilities} />
                </DetailSection>
              )}
              {opportunity.requirements.length > 0 && (
                <DetailSection title="Lo indispensable">
                  <BulletList items={opportunity.requirements} />
                </DetailSection>
              )}
              {opportunity.desirable.length > 0 && (
                <DetailSection title="Suma, pero no es requisito">
                  <BulletList items={opportunity.desirable} />
                </DetailSection>
              )}
              <div className="border-t border-line pt-6 lg:hidden">
                {source}
              </div>
            </div>

            <section className="taped mt-14 rounded-panel bg-paper p-6 pt-8 shadow-paper [--tape-color:rgb(17_144_157/0.4)] [--tape-r:2.5deg] [--tape-x:70%] sm:p-8 sm:pt-9">
              <div className="flex items-start gap-4">
                <StartupLogo
                  monogram={organization.monogram}
                  logoUrl={organization.logoUrl}
                />
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-[-0.02em]">
                    Sobre {organization.name}
                  </h2>
                  <p className="mt-1 text-[15px] leading-6 text-body">
                    {organization.shortDescription}
                  </p>
                  <p className="mt-1.5 font-meta text-[13px] tracking-[0.02em] text-muted">
                    {[
                      organization.industry,
                      organization.stage,
                      organization.teamSize,
                      organization.city,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
              {siblings.length > 0 && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="text-[13px] font-medium text-muted">
                    También en {organization.name}
                  </p>
                  <OpportunityCards className="mt-6">
                    {siblings.slice(0, 3).map((item, index) => (
                      <OpportunityCard
                        key={item.id}
                        opportunity={item}
                        href={`/oportunidades/${item.slug}?from=${encodeURIComponent(from)}`}
                        today={today}
                        index={index}
                      />
                    ))}
                  </OpportunityCards>
                </div>
              )}
              <Link
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-action hover:underline"
                href={startupHref}
              >
                Ver {organization.name}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>

            {similar.length > 0 && (
              <section className="mt-12">
                <h2 className="text-lg font-semibold tracking-[-0.02em]">
                  Oportunidades similares
                </h2>
                <OpportunityCards className="mt-6">
                  {similar.map((item, index) => (
                    <OpportunityCard
                      key={item.opportunity.id}
                      opportunity={item.opportunity}
                      organization={item.organization.name}
                      href={`/oportunidades/${item.opportunity.slug}?from=${encodeURIComponent(from)}`}
                      today={today}
                      index={index}
                    />
                  ))}
                </OpportunityCards>
              </section>
            )}
          </div>

          <aside
            className="lg:sticky lg:top-24 lg:self-start"
            aria-label="Postular y condiciones"
          >
            <div className="lg:taped lg:rounded-panel lg:bg-paper lg:p-5 lg:pt-8 lg:shadow-paper lg:[--tape-color:rgb(255_210_63/0.8)] lg:[--tape-r:3deg] lg:[--tape-x:62%]">
              <FactList facts={facts} className="mb-6 hidden lg:grid" />
              <OpportunityActions
                opportunitySlug={opportunity.slug}
                mode={opportunity.applicationMode}
                applicationUrl={opportunity.applicationUrl}
                open={open}
                trackable={
                  open &&
                  !opportunity.isDemo &&
                  opportunity.applicationMode === "external"
                }
                authenticated={Boolean(user)}
                initialSaved={initiallySaved}
                initialRecorded={initiallyRecorded}
                autoSave={query.guardar === "1"}
                autoRecord={query.registrar === "1"}
                from={from}
              />
              <div className="mt-6 hidden border-t border-line pt-5 lg:block">
                {source}
              </div>
            </div>
          </aside>
        </div>
      </article>
    </SiteShell>
  );
}
