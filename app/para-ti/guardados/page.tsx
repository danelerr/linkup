import type { Metadata } from "next";
import Link from "next/link";
import {
  OpportunityCard,
  OpportunityCards,
} from "@/components/opportunity-card";
import { textLinkClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { opportunitiesWithOrganizations } from "@/lib/catalog";
import { requireSyncedUser } from "@/lib/current-user";
import { todayIso } from "@/lib/dates";
import { listSavedOpportunitySlugs } from "@/lib/user-data";

export const metadata: Metadata = {
  title: "Guardados",
  robots: { index: false, follow: false },
};

export default async function SavedPage() {
  const user = await requireSyncedUser("/para-ti/guardados");
  const saved = await opportunitiesWithOrganizations(
    await listSavedOpportunitySlugs(user.userId),
  );
  const today = todayIso();
  return (
    <div className="grid gap-8">
      <PageHeader
        title="Guardados"
        description="Las que cierran pronto aparecen marcadas."
      />
      {saved.length ? (
        <OpportunityCards className="pt-3">
          {saved.map(({ opportunity, organization }, index) => (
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
