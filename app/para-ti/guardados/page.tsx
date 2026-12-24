import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCalendar } from "@/components/closing-calendar";
import {
  OpportunityCard,
  OpportunityCards,
} from "@/components/opportunity-card";
import { textLinkClass } from "@/components/ui/button";
import {
  EmptyState,
  PageHeader,
  sectionTitleClass,
} from "@/components/ui/layout";
import { ViewToggle } from "@/components/view-toggle";
import { isOpportunityOpen, opportunitiesWithOrganizations } from "@/lib/catalog";
import { requireSyncedUser } from "@/lib/current-user";
import { todayIso } from "@/lib/dates";
import { getEmailNotices, REMINDER_DAYS, remindersEnabled } from "@/lib/notices";
import { parseView } from "@/lib/sentence";
import { listSavedOpportunitySlugs } from "@/lib/user-data";

export const metadata: Metadata = {
  title: "Guardados",
  robots: { index: false, follow: false },
};

const hrefFor = (slug: string) => `/oportunidades/${slug}`;

export default async function SavedPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string | string[] }>;
}) {
  const user = await requireSyncedUser("/para-ti/guardados");
  const view = parseView((await searchParams).vista);
  const saved = await opportunitiesWithOrganizations(
    await listSavedOpportunitySlugs(user.userId),
  );
  const today = todayIso();
  const reminders = remindersEnabled() && (await getEmailNotices(user.userId));
  // What closes first goes first; what has no date waits after it.
  const open = saved
    .filter(({ opportunity }) => isOpportunityOpen(opportunity))
    .sort((a, b) =>
      (a.opportunity.closesAt ?? "9").localeCompare(b.opportunity.closesAt ?? "9"),
    );
  const closed = saved.filter(({ opportunity }) => !isOpportunityOpen(opportunity));
  const dated = open.flatMap(({ opportunity, organization }) =>
    opportunity.closesAt
      ? [{ ...opportunity, closesAt: opportunity.closesAt, organization: organization.name }]
      : [],
  );
  const calendar = view === "calendario" && dated.length > 0;
  const groups = [
    {
      key: "abiertas",
      title: calendar ? "Sin fecha de cierre" : "",
      items: calendar ? open.filter(({ opportunity }) => !opportunity.closesAt) : open,
    },
    { key: "cerradas", title: "Ya cerraron", items: closed },
  ].filter((group) => group.items.length);

  return (
    <div className="grid gap-8">
      <PageHeader
        title="Guardados"
        description={
          saved.length > 0 && (
            <>
              Primero, lo que cierra antes.
              {reminders && (
                <>
                  {" "}
                  Te escribimos {REMINDER_DAYS} días antes de cada cierre.{" "}
                  <Link className={textLinkClass} href="/para-ti/perfil#correos">
                    Cambiar
                  </Link>
                </>
              )}
            </>
          )
        }
        actions={
          dated.length > 0 && (
            <ViewToggle
              view={view}
              hrefFor={(key) =>
                key === "calendario"
                  ? "/para-ti/guardados?vista=calendario"
                  : "/para-ti/guardados"
              }
            />
          )
        }
      />
      {saved.length ? (
        <div className="grid gap-12">
          {calendar && (
            <ClosingCalendar items={dated} today={today} hrefFor={hrefFor} />
          )}
          {groups.map(({ key, title, items }) => (
            <section key={key} aria-label={title || "Guardadas abiertas"}>
              {title && <h2 className={sectionTitleClass}>{title}</h2>}
              <OpportunityCards className={title ? "mt-3" : undefined}>
                {items.map(({ opportunity, organization }, index) => (
                  <OpportunityCard
                    key={opportunity.id}
                    opportunity={opportunity}
                    organization={organization.name}
                    href={hrefFor(opportunity.slug)}
                    today={today}
                    index={index}
                  />
                ))}
              </OpportunityCards>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No guardaste oportunidades todavía."
          actions={
            <Link className={textLinkClass} href="/">
              Explorar oportunidades abiertas
            </Link>
          }
        >
          Usa “Guardar” en cualquier oportunidad para volver a ella después.
        </EmptyState>
      )}
    </div>
  );
}
