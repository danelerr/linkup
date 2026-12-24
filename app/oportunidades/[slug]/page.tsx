import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarLeaf } from "@/components/calendar-leaf";
import { CountStep } from "@/components/count-step";
import {
  BackLink,
  BulletList,
  FactList,
  Notice,
  Paragraphs,
  SourceStamp,
  type Fact,
} from "@/components/detail";
import {
  keepYears,
  OpportunityCard,
  OpportunityCards,
  OpportunityFacts,
} from "@/components/opportunity-card";
import { OpportunityActions } from "@/components/opportunity-actions";
import { RequirementChecklist } from "@/components/requirement-checklist";
import { ShareActions } from "@/components/share-actions";
import { SiteShell } from "@/components/site-shell";
import { Sticker } from "@/components/stickers";
import { Torn } from "@/components/torn";
import { Badge } from "@/components/ui/badge";
import { textLinkClass } from "@/components/ui/button";
import { containerClass } from "@/components/ui/layout";
import { StartupLogo } from "@/components/ui/startup-logo";
import { safeRelativeReturnPath } from "@/lib/navigation";
import { getCurrentUser } from "@/lib/session";
import {
  formatShortDate,
  isOpportunityOpen,
  openOfSameType,
  opportunitiesForOrganization,
  opportunityBySlug,
  organizationForOpportunity,
  similarOpportunities,
} from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { dateParts, formatLongDate, timeLeftText, todayIso } from "@/lib/dates";
import { kindOf } from "@/lib/kinds";
import { ageText, costText, deadlineGroup } from "@/lib/sentence";
import { siteOrigin } from "@/lib/site";
import {
  isOpportunitySaved,
  listApplications,
  syncUser,
} from "@/lib/user-data";

export const dynamic = "force-dynamic";

/** One part of the sheet: always in the same order, on every opportunity. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-dashed border-line pt-8 first:border-0 first:pt-0">
      <h2 className="text-[1.75rem] leading-tight font-bold tracking-[-0.025em]">
        {title}
      </h2>
      <div className="mt-3 text-[17px] leading-7.5 text-body">{children}</div>
    </section>
  );
}

/** "campusfrance.org", to say where a link leads. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const opportunity = await opportunityBySlug(slug);
  if (!opportunity) return {};
  const organization = await organizationForOpportunity(opportunity);
  const url = `/oportunidades/${opportunity.slug}`;
  // The images come from opengraph-image.tsx and twitter-image.tsx.
  const share = { title: opportunity.title, description: opportunity.summary };
  return {
    title: `${opportunity.title} en ${organization?.name ?? "una organización"}`,
    description: opportunity.summary,
    alternates: { canonical: url },
    openGraph: { ...share, type: "article", locale: "es_419", siteName: "LinkUp", url },
    twitter: { ...share, card: "summary_large_image" },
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
  const { closesAt } = opportunity;
  const closed = Boolean(closesAt && closesAt < today);
  const soon = open && deadlineGroup(closesAt, today) === "week";
  const startupHref = `/organizaciones/${organization.slug}?from=${encodeURIComponent(from)}`;
  const siblings = (
    await opportunitiesForOrganization(organization.slug)
  ).filter((item) => item.slug !== opportunity.slug);
  const similar = await similarOpportunities(opportunity);
  const kind = kindOf(opportunity.type);
  // Without calls of the same area and level, others of the same kind, and
  // the title says so. What the organization already shows is not repeated.
  const sameType = similar.length ? [] : await openOfSameType(opportunity, 6);
  const related = (similar.length ? similar : sameType)
    .filter((item) => !siblings.some((other) => other.slug === item.opportunity.slug))
    .slice(0, 3);
  const field = `var(--color-${kind.key}-tint)`;
  const native = opportunity.applicationMode === "native";
  const host = hostOf(opportunity.applicationUrl);
  const cost = costText(opportunity);

  const basics: Fact[] = [
    {
      label: "Dónde",
      value:
        opportunity.modality === "Remoto"
          ? "En línea"
          : opportunity.location || opportunity.modality,
      detail:
        opportunity.modality !== "Remoto" &&
        opportunity.location &&
        opportunity.location !== opportunity.modality
          ? opportunity.modality
          : undefined,
    },
    { label: "Cuánto dura", value: opportunity.dedication },
    ...(opportunity.area ? [{ label: "Tema", value: opportunity.area }] : []),
  ];
  const audience: Fact[] = [
    ...(ageText(opportunity)
      ? [{ label: "Edad", value: ageText(opportunity) }]
      : []),
    ...(opportunity.countriesAccepted
      ? [{ label: "Desde dónde", value: opportunity.countriesAccepted }]
      : []),
    ...(opportunity.level
      ? [{ label: "Nivel", value: opportunity.level }]
      : []),
  ];
  const deadline = (
    <div className="flex items-center gap-5">
      <CalendarLeaf closesAt={closesAt} today={today} kind={kind.key} size="lg" />
      <p className="text-base leading-snug text-body">
        {closesAt ? (
          <>
            <b
              className={cx(
                "block font-display text-[1.75rem] leading-[1.05] font-bold tracking-[-0.025em] whitespace-nowrap lg:text-2xl",
                soon ? "text-hot" : "text-ink",
              )}
            >
              {timeLeftText(closesAt, today)}
            </b>
            <span className="mt-1.5 block">
              {closed ? "Cerró" : "Cierra"} el {formatLongDate(closesAt)}
            </span>
          </>
        ) : (
          <>
            <b className="block font-display text-[1.75rem] leading-[1.05] font-bold tracking-[-0.025em] text-ink lg:text-2xl">
              Sin fecha de cierre
            </b>
            <span className="mt-1.5 block">Postula cuando quieras</span>
          </>
        )}
      </p>
    </div>
  );
  const source = (
    <>
      <SourceStamp
        label={opportunity.sourceLabel}
        verifiedAt={opportunity.verifiedAt}
        sourceUrl={opportunity.sourceUrl}
        today={today}
      />
      <Link
        className={`${textLinkClass} mt-3 inline-flex min-h-8 items-center text-sm`}
        href={`/agregar?tipo=correccion&startup=${organization.slug}`}
      >
        ¿Algo está mal? Avísanos
      </Link>
    </>
  );

  return (
    <SiteShell actionBar field={field} closing="other" bleed>
      <CountStep step="ficha" id={opportunity.slug} kind={kind.key} />
      <article>
        <header
          className="grain relative pt-3 pb-24 sm:pt-6 lg:pb-40"
          style={{ backgroundColor: field }}
        >
          <div className={cx(containerClass, "relative")}>
            <BackLink href={from} className="text-body">
              Volver
            </BackLink>
            <div className="mt-4 max-w-[760px] lg:mt-8 lg:max-w-[800px]">
              <Link
                className="group inline-flex items-center gap-3 pr-24"
                href={startupHref}
              >
                <span className="shrink-0 rounded-[12px] bg-paper">
                  <StartupLogo
                    monogram={organization.monogram}
                    logoUrl={organization.logoUrl}
                    size={40}
                  />
                </span>
                <span className="text-[17px] leading-snug">
                  <b
                    className="font-black"
                    style={{ color: `var(--color-${kind.key})` }}
                  >
                    {kind.article[0].toUpperCase() + kind.article.slice(1)}
                  </b>{" "}
                  de{" "}
                  <span className="font-bold underline-offset-4 group-hover:underline">
                    {organization.name}
                  </span>
                </span>
              </Link>
              <h1 className="mt-5 text-[2.625rem] leading-[1] font-bold tracking-[-0.035em] text-balance sm:text-[4rem]">
                {keepYears(opportunity.title)}
              </h1>
              <p className="mt-5 max-w-[56ch] text-lg leading-8 text-body sm:text-[1.3125rem] sm:leading-9">
                {opportunity.summary}
              </p>
              <OpportunityFacts
                opportunity={opportunity}
                className="!mx-0 !mt-6 !gap-x-6 !border-0 !p-0 !text-[17px]"
              />
              {opportunity.managedByLinkUp && (
                <Badge tone="info" className="mt-5">
                  Gestionada por LinkUp
                </Badge>
              )}
              <div className="mt-9 lg:hidden">{deadline}</div>
            </div>
            <Sticker
              kind={kind.key}
              className="absolute top-2 right-4 size-24 rotate-[9deg] drop-shadow-[0_4px_0_rgb(15_49_81/0.16)] sm:right-6 sm:size-36 lg:top-6 lg:right-16 lg:size-52"
            />
          </div>
        </header>

        <div className="relative">
          <Torn color={field} shift={-90} />
          <div
            className={cx(
              containerClass,
              "relative z-2 grid gap-6 lg:grid-cols-[minmax(0,1fr)_372px] lg:gap-10",
            )}
          >
            <aside
              className="-mt-10 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:-mt-24 lg:self-start"
              aria-label="Postular y guardar"
            >
              <div className="rounded-panel bg-paper p-4 shadow-paper sm:p-6 lg:p-7">
                <div className="mb-7 hidden lg:block">{deadline}</div>
                <OpportunityActions
                  opportunitySlug={opportunity.slug}
                  kind={kind.key}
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
                <ShareActions
                  className="lg:mt-6 lg:border-t lg:border-line lg:pt-6"
                  url={`${siteOrigin("http://localhost:3000")}/oportunidades/${opportunity.slug}`}
                  message={
                    closesAt && open
                      ? `${opportunity.title}. Cierra el ${dateParts(closesAt).day} de ${dateParts(closesAt).month}.`
                      : `${opportunity.title}.`
                  }
                  calendarHref={
                    closesAt && open
                      ? `/oportunidades/${opportunity.slug}/cierre.ics`
                      : undefined
                  }
                />
                <div className="mt-6 hidden border-t border-line pt-6 lg:block">
                  {source}
                </div>
              </div>
            </aside>

            <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:-mt-16">
              {!open && (
                <Notice tone="warning" className="mb-5 text-base">
                  {closed
                    ? `Esta oportunidad cerró el ${formatShortDate(closesAt!)}.`
                    : "Esta oportunidad ya no recibe postulaciones."}{" "}
                  Puedes guardarla o ver otras más abajo.
                </Notice>
              )}
              {opportunity.isDemo && (
                <Notice title="Oportunidad de ejemplo" className="mb-5">
                  No es real. No envíes datos personales.
                </Notice>
              )}
              <div className="grid gap-9 rounded-panel bg-paper p-6 shadow-paper sm:p-10">
                <Part title="De qué se trata">
                  <Paragraphs text={opportunity.description} />
                  <FactList
                    facts={basics}
                    className="mt-7 grid-cols-1 sm:grid-cols-3"
                  />
                </Part>
                {/* Never left out: without a figure, it says so (docs/producto.md). */}
                <Part
                  title={
                    cost === "Gratis" || cost === "De pago"
                      ? "Cuánto cuesta"
                      : "Qué te dan"
                  }
                >
                  <p className="font-display text-[1.375rem] leading-8 font-semibold tracking-[-0.01em] text-ink">
                    {opportunity.compensation || "Monto no informado"}
                  </p>
                </Part>
                {opportunity.responsibilities.length > 0 && (
                  <Part title="Qué harías">
                    <BulletList items={opportunity.responsibilities} />
                  </Part>
                )}
                {(audience.length > 0 || opportunity.requirements.length > 0) && (
                  <Part title="Quién puede postular">
                    {audience.length > 0 && (
                      <FactList
                        facts={audience}
                        className="mt-5 mb-6 grid-cols-1 sm:grid-cols-3"
                      />
                    )}
                    {opportunity.requirements.length > 0 && (
                      <RequirementChecklist
                        slug={opportunity.slug}
                        items={opportunity.requirements}
                      />
                    )}
                  </Part>
                )}
                {opportunity.desirable.length > 0 && (
                  <Part title="Suma, pero no es requisito">
                    <BulletList items={opportunity.desirable} />
                  </Part>
                )}
                {open && !opportunity.isDemo && (
                  <Part title="Cómo postular">
                    <ol className="mt-1 grid gap-4">
                      {(native
                        ? [
                            "Completa tu perfil en Para ti. Es lo que verá la organización.",
                            `Responde sus preguntas y envía tu postulación aquí mismo${closesAt ? `, hasta el ${dateParts(closesAt).day} de ${dateParts(closesAt).month}` : ""}.`,
                            "Mira en Para ti cuándo la ven y en qué queda.",
                          ]
                        : [
                            <>
                              Lee la{" "}
                              <a
                                className={textLinkClass}
                                href={opportunity.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                fuente oficial
                                <ArrowUpRight className="ml-0.5 inline size-4" aria-hidden="true" />
                                <span className="sr-only"> (se abre en otra pestaña)</span>
                              </a>{" "}
                              por si algo cambió desde que la revisamos.
                            </>,
                            `Postula en ${host || "el sitio oficial"}${closesAt ? `, hasta el ${dateParts(closesAt).day} de ${dateParts(closesAt).month}` : ""}.`,
                            "Vuelve y regístrala en tus postulaciones para seguir cómo avanza.",
                          ]
                      ).map((step, index) => (
                        <li className="grid grid-cols-[36px_1fr] gap-3" key={index}>
                          <span
                            className="hand grid size-9 place-items-center rounded-full bg-sun text-lg text-ink"
                            aria-hidden="true"
                          >
                            {index + 1}
                          </span>
                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </Part>
                )}
                <div className="border-t-2 border-dashed border-line pt-6 lg:hidden">
                  {source}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={cx(containerClass, "grid gap-16 pt-16 pb-24 lg:pt-24 lg:pb-32")}>
          <section>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
              <StartupLogo
                monogram={organization.monogram}
                logoUrl={organization.logoUrl}
                size={64}
              />
              <div className="min-w-[240px] flex-1">
                <h2 className="text-[1.75rem] leading-tight font-bold tracking-[-0.025em]">
                  {organization.name}
                </h2>
                <p className="mt-1 max-w-[62ch] text-[17px] leading-7 text-body">
                  {organization.shortDescription}
                </p>
              </div>
              <Link
                className="inline-flex min-h-11 items-center gap-1.5 font-bold text-action hover:underline"
                href={startupHref}
              >
                Ver la organización
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            {siblings.length > 0 && (
              <OpportunityCards
                className={cx("mt-8", siblings.length === 1 && "max-w-[760px]")}
              >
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
            )}
          </section>
          {related.length > 0 && (
            <section>
              <h2 className="text-[1.75rem] leading-tight font-bold tracking-[-0.025em] sm:text-4xl">
                {similar.length
                  ? "Oportunidades similares"
                  : `Más en ${kind.plural.toLowerCase()}`}
              </h2>
              <OpportunityCards
                className={cx("mt-6", related.length === 1 && "max-w-[760px]")}
              >
                {related.map((item, index) => (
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
      </article>
    </SiteShell>
  );
}
