import type { Metadata } from "next";
import { ArrowRight, CircleCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { ApplicationProgress } from "@/components/application-progress";
import {
  OpportunityCard,
  OpportunityCards,
} from "@/components/opportunity-card";
import { Sticker, type ExtraSticker } from "@/components/stickers";
import { Torn } from "@/components/torn";
import { Badge } from "@/components/ui/badge";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import {
  containerClass,
  EmptyState,
  PageHeader,
  sectionTitleClass,
} from "@/components/ui/layout";
import {
  isStage,
  memberRoleLabels,
  statusInfo,
  userRoleLabels,
} from "@/lib/application-status";
import {
  isOpportunityOpen,
  opportunitiesWithOrganizations,
  opportunityBySlug,
  organizationForOpportunity,
  organizationNames,
} from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { todayIso } from "@/lib/dates";
import { directoryHref } from "@/lib/directory-filters";
import { getCurrentUser, signInPath } from "@/lib/session";
import {
  getProfile,
  listApplications,
  getUserRole,
  listOrganizationMemberships,
  listSavedOpportunitySlugs,
  listSavedSearches,
  profileReadiness,
  syncUser,
} from "@/lib/user-data";

export const metadata: Metadata = {
  title: "Para ti",
  robots: { index: false, follow: false },
};

// Each section is a cutout with its own sticker (docs/marca.md).
const sections: {
  sticker: ExtraSticker;
  title: string;
  text: string;
  tone: string;
}[] = [
  {
    sticker: "saved",
    title: "Guardados",
    text: "Las oportunidades que quieres revisar después. Las que cierran pronto aparecen marcadas.",
    tone: "bg-beca-tint -rotate-1",
  },
  {
    sticker: "sent",
    title: "Postulaciones",
    text: "Las que enviaste y en qué estado está cada una.",
    tone: "bg-inter-tint rotate-[0.8deg]",
  },
  {
    sticker: "bell",
    title: "Alertas",
    text: "Búsquedas guardadas que te muestran las oportunidades nuevas que coinciden.",
    tone: "bg-volun-tint rotate-[0.6deg]",
  },
  {
    sticker: "id",
    title: "Perfil",
    text: "Lo que lograste y lo que buscas. Una organización solo lo ve si postulas dentro de LinkUp.",
    tone: "bg-curso-tint -rotate-[0.8deg]",
  },
];

/** What the section is for, shown with a sample before asking to sign in. */
function SignedOut() {
  return (
    <>
      <section className="grain bg-mint pt-9 pb-20 sm:pt-16 sm:pb-28">
        <div
          className={cx(
            containerClass,
            "grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16",
          )}
        >
          <div>
            <h1 className="max-w-[12ch] text-[2.75rem] leading-[1] font-bold tracking-[-0.035em] text-balance sm:text-[4rem]">
              Sigue tu camino en LinkUp
            </h1>
            <p className="mt-5 max-w-[44ch] text-lg leading-8 text-body sm:text-xl sm:leading-9">
              En Para ti guardas lo que te interesa, ves en un calendario qué
              cierra primero y anotas cómo avanza cada postulación hasta el
              resultado.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                className={buttonClass({ size: "lg" })}
                href={signInPath("/para-ti")}
              >
                Ingresar
              </Link>
              <p className="text-base text-body">
                Es gratis. Si es tu primera vez, la cuenta se crea con tu correo.
              </p>
            </div>
          </div>
          <div className="rotate-1 rounded-panel bg-paper p-6 shadow-paper sm:p-8">
            <div className="flex items-start gap-4">
              <Sticker
                kind="inter"
                className="size-16 shrink-0 -rotate-6 drop-shadow-[0_3px_0_rgb(15_49_81/0.16)]"
              />
              <p className="pt-1">
                <b className="block font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-ink">
                  Tu intercambio
                </b>
                <span className="text-base text-body">
                  Un ejemplo: ya llegaste a la entrevista
                </span>
              </p>
            </div>
            <ApplicationProgress
              className="mt-4"
              status="entrevista"
              mode="external"
            />
          </div>
        </div>
      </section>
      <section className="relative pt-24 pb-28 sm:pt-32 sm:pb-36" aria-label="Qué hay en Para ti">
        <Torn color="var(--color-mint)" shift={-120} />
        <ul
          className={cx(
            containerClass,
            "grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4",
          )}
        >
          {sections.map(({ sticker, title, text, tone }) => (
            <li
              className={cx("relative rounded-panel p-6 pt-14 shadow-paper", tone)}
              key={title}
            >
              <Sticker
                kind={sticker}
                className="absolute -top-9 left-4 size-20 rotate-[-7deg] drop-shadow-[0_3px_0_rgb(15_49_81/0.16)]"
              />
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">
                {title}
              </h2>
              <p className="mt-2 text-base leading-6.5 text-body">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default async function ForYouPage() {
  const user = await getCurrentUser();
  if (!user) return <SignedOut />;
  await syncUser(user);
  const [profile, savedSlugs, applicationRows, alerts, memberships, role] =
    await Promise.all([
      getProfile(user.userId),
      listSavedOpportunitySlugs(user.userId),
      listApplications(user.userId),
      listSavedSearches(user.userId),
      listOrganizationMemberships(user.userId),
      getUserRole(user.userId),
    ]);
  const readiness = profileReadiness(profile);
  const profileDone = readiness.readyToApply || readiness.underAge;
  const firstName = user.displayName.split(" ")[0];
  const recentApplication = applicationRows[0];
  const recentOpportunity = recentApplication
    ? await opportunityBySlug(recentApplication.opportunitySlug)
    : null;
  const recentOrganization = recentOpportunity
    ? await organizationForOpportunity(recentOpportunity)
    : null;
  const today = todayIso();
  const applied = new Set(applicationRows.map((row) => row.opportunitySlug));
  // What can still be sent, soonest first: the reason to come back today.
  const closing = (await opportunitiesWithOrganizations(savedSlugs))
    .filter(
      ({ opportunity }) =>
        opportunity.closesAt &&
        isOpportunityOpen(opportunity) &&
        !applied.has(opportunity.slug),
    )
    .sort((a, b) =>
      a.opportunity.closesAt!.localeCompare(b.opportunity.closesAt!),
    )
    .slice(0, 2);
  const workspaceNames = await organizationNames(
    memberships.map((membership) => membership.organizationSlug),
  );
  // "Flexible" is a preference, not a directory filter.
  const exploreHref = directoryHref({
    abiertas: "1",
    modalidad: ["Remoto", "Híbrido", "Presencial"].includes(profile.modality)
      ? profile.modality
      : "",
  });
  const summary = [
    {
      href: "/para-ti/guardados",
      sticker: "saved" as const,
      count: savedSlugs.length,
      label: savedSlugs.length === 1 ? "guardada" : "guardadas",
      tone: "bg-beca-tint -rotate-1",
    },
    {
      href: "/para-ti/postulaciones",
      sticker: "sent" as const,
      count: applicationRows.length,
      label: applicationRows.length === 1 ? "postulación" : "postulaciones",
      tone: "bg-inter-tint rotate-[0.8deg]",
    },
    {
      href: "/para-ti/alertas",
      sticker: "bell" as const,
      count: alerts.length,
      label: alerts.length === 1 ? "alerta" : "alertas",
      tone: "bg-volun-tint -rotate-[0.6deg]",
    },
  ];

  return (
    <div className="grid gap-12">
      <PageHeader title={`Hola, ${firstName}`} />

      <section
        className="grid grid-cols-3 gap-3 sm:gap-5"
        aria-label="Resumen de actividad"
      >
        {summary.map(({ href, sticker, count, label, tone }) => (
          <Link
            key={href}
            href={href}
            className={cx(
              "flex min-w-0 flex-col gap-3 rounded-panel p-3 shadow-paper transition-[rotate,translate] duration-300 hover:-translate-y-1 hover:rotate-0 sm:p-5",
              tone,
            )}
          >
            <Sticker
              kind={sticker}
              className="size-12 -rotate-6 drop-shadow-[0_2px_0_rgb(15_49_81/0.16)]"
            />
            <span>
              <strong className="block font-display text-4xl leading-none font-bold text-ink tabular-nums">
                {count}
              </strong>
              <span className="mt-1 block text-[13px] font-bold text-body sm:text-[15px]">
                {label}
              </span>
            </span>
          </Link>
        ))}
      </section>

      {closing.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className={sectionTitleClass}>Lo próximo que cierra</h2>
            <Link
              className={cx(textLinkClass, "text-base")}
              href="/para-ti/guardados?vista=calendario"
            >
              Ver el calendario
            </Link>
          </div>
          <OpportunityCards className="mt-3">
            {closing.map(({ opportunity, organization }, index) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                organization={organization.name}
                href={`/oportunidades/${opportunity.slug}`}
                today={today}
                index={index}
              />
            ))}
          </OpportunityCards>
        </section>
      )}

      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className={sectionTitleClass}>Tu última postulación</h2>
          {recentApplication && (
            <Link
              className={cx(textLinkClass, "text-base")}
              href="/para-ti/postulaciones"
            >
              Ver todas
            </Link>
          )}
        </div>
        {recentApplication && recentOpportunity ? (
          <Link
            className="group mt-4 block rounded-panel bg-paper p-6 shadow-paper transition-transform duration-200 hover:-translate-y-0.5"
            href="/para-ti/postulaciones"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0">
                <span className="block font-display text-xl leading-tight font-bold tracking-[-0.02em] group-hover:text-action">
                  {recentOpportunity.title}
                </span>
                <span className="mt-1 block text-base text-body">
                  {recentOrganization?.name}
                </span>
              </p>
              {/* The path names every stage; the badge, what is not one. */}
              {!isStage(recentApplication) && (
                <Badge tone={statusInfo(recentApplication.status).tone}>
                  {statusInfo(recentApplication.status).label}
                </Badge>
              )}
            </div>
            <ApplicationProgress
              className="mt-5 sm:mt-2"
              status={recentApplication.status}
              mode={recentApplication.mode}
            />
          </Link>
        ) : (
          <EmptyState
            className="mt-4"
            title="Todavía no registraste postulaciones."
            actions={
              <Link className={textLinkClass} href={exploreHref}>
                Buscar oportunidades
              </Link>
            }
          />
        )}
      </section>

      <section
        className={cx(
          "flex flex-col gap-5 rounded-panel p-5 sm:flex-row sm:items-center sm:p-6",
          readiness.readyToApply ? "bg-success-soft" : "bg-paper",
        )}
      >
        <span
          className={cx(
            "grid size-11 shrink-0 place-items-center rounded-full",
            readiness.readyToApply
              ? "bg-paper text-success"
              : "bg-surface text-action",
          )}
          aria-hidden="true"
        >
          {readiness.readyToApply ? (
            <CircleCheck className="size-5" />
          ) : (
            <UserRound className="size-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">
            {readiness.readyToApply
              ? "Ya puedes postular dentro de LinkUp."
              : readiness.underAge
                ? "Tu perfil está completo."
                : "Deja listo tu perfil para postular."}
          </h2>
          {readiness.readyToApply ? (
            <p className="mt-1 text-sm leading-6 text-body">
              Revisarás exactamente qué se comparte antes de cada envío.
            </p>
          ) : readiness.underAge ? (
            <p className="mt-1 text-sm leading-6 text-body">
              Postular dentro de LinkUp es para mayores de 18 años. Con menos
              edad, postulas en el sitio oficial de cada organización.
            </p>
          ) : (
            <div className="mt-3">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-surface"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={readiness.total}
                aria-valuenow={readiness.complete}
                aria-label="Datos esenciales completos"
              >
                <span
                  className="block h-full rounded-full bg-action"
                  style={{
                    width: `${(readiness.complete / readiness.total) * 100}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-sm text-body">
                {readiness.complete} de {readiness.total} datos esenciales.
                Solo compartimos una copia cuando confirmas una postulación.
              </p>
            </div>
          )}
        </div>
        <Link
          className={buttonClass({
            variant: profileDone ? "secondary" : "primary",
            className: "sm:shrink-0",
          })}
          href={profileDone ? exploreHref : "/para-ti/perfil"}
        >
          {profileDone
            ? "Explorar oportunidades"
            : "Completar perfil"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>

      {(memberships.length > 0 || role === "admin" || role === "curator") && (
        <section>
          <h2 className={sectionTitleClass}>Tus espacios</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {memberships.map((membership) => (
              <Link
                className="group flex items-center justify-between gap-4 rounded-panel bg-paper p-5 shadow-paper transition-transform duration-200 hover:-translate-y-0.5"
                href={`/organizacion/${membership.organizationSlug}/panel`}
                key={membership.organizationSlug}
              >
                <span className="min-w-0">
                  <span className="block font-semibold group-hover:text-action">
                    {workspaceNames.get(membership.organizationSlug) ??
                      membership.organizationSlug}
                  </span>
                  <span className="text-[13px] text-muted">
                    {memberRoleLabels[membership.memberRole] ??
                      membership.memberRole}
                  </span>
                </span>
                <ArrowRight className="size-4 text-action" aria-hidden="true" />
              </Link>
            ))}
            {(role === "admin" || role === "curator") && (
              <Link
                className="group flex items-center justify-between gap-4 rounded-panel bg-paper p-5 shadow-paper transition-transform duration-200 hover:-translate-y-0.5"
                href="/admin"
              >
                <span>
                  <span className="block font-semibold group-hover:text-action">
                    Operación de LinkUp
                  </span>
                  <span className="text-[13px] text-muted">
                    {userRoleLabels[role]}
                  </span>
                </span>
                <ArrowRight className="size-4 text-action" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
