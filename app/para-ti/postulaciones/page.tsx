import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ApplicationProgress } from "@/components/application-progress";
import { ApplicationStatusControl } from "@/components/application-status-control";
import { ResultCheckForm } from "@/components/result-check-form";
import { Sticker } from "@/components/stickers";
import { FormSuccess } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { textLinkClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { listResultChecks } from "@/lib/achievements";
import { isResult, isStage, statusInfo } from "@/lib/application-status";
import {
  formatShortDate,
  opportunitiesWithOrganizations,
} from "@/lib/catalog";
import { requireSyncedUser } from "@/lib/current-user";
import { kindOf } from "@/lib/kinds";
import { listApplications } from "@/lib/user-data";

export const metadata: Metadata = {
  title: "Postulaciones",
  robots: { index: false, follow: false },
};

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ enviada?: string }>;
}) {
  const user = await requireSyncedUser("/para-ti/postulaciones");
  const params = await searchParams;
  const [rows, checks] = await Promise.all([
    listApplications(user.userId),
    listResultChecks(user.userId),
  ]);
  const listed = new Map(
    (
      await opportunitiesWithOrganizations(
        rows.map((row) => row.opportunitySlug),
      )
    ).map((item) => [item.opportunity.slug, item]),
  );
  return (
    <div className="grid gap-8">
      <PageHeader
        title="Postulaciones"
        description="Las que enviaste por LinkUp y las que registraste desde el sitio de cada organización."
      />
      {params.enviada === "1" && (
        <FormSuccess>
          Postulación enviada. Guardamos una copia de lo que compartiste.
        </FormSuccess>
      )}
      {rows.length ? (
        <div className="grid gap-6">
          {rows.map((row) => {
            const item = listed.get(row.opportunitySlug);
            if (!item) return null;
            const { opportunity, organization } = item;
            const info = statusInfo(row.status);
            return (
              <article
                className="rounded-panel bg-paper p-6 shadow-paper sm:p-7"
                key={row.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-4">
                    <Sticker
                      kind={kindOf(opportunity.type).key}
                      className="size-16 shrink-0 -rotate-6 drop-shadow-[0_2px_0_rgb(15_49_81/0.16)]"
                    />
                    <div className="min-w-0">
                      <h2 className="text-2xl leading-tight font-bold tracking-[-0.02em]">
                        <Link
                          className="hover:text-action"
                          href={`/oportunidades/${opportunity.slug}`}
                        >
                          {opportunity.title}
                        </Link>
                      </h2>
                      <p className="mt-1 text-[15px] text-body">
                        {organization.name},{" "}
                        {row.mode === "native"
                          ? "postulación en LinkUp"
                          : "sitio oficial"}
                        , el{" "}
                        {formatShortDate(row.createdAt.toISOString().slice(0, 10))}
                      </p>
                    </div>
                  </div>
                  {!isStage(row) && <Badge tone={info.tone}>{info.label}</Badge>}
                </div>
                <ApplicationProgress
                  className="mt-8 sm:mt-3"
                  status={row.status}
                  mode={row.mode}
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-line pt-5">
                  <ApplicationStatusControl
                    applicationId={row.id}
                    mode={row.mode}
                    currentStatus={row.status}
                  />
                  <Link
                    className={`${textLinkClass} inline-flex items-center gap-1 text-sm`}
                    href={`/oportunidades/${opportunity.slug}`}
                  >
                    Ver oportunidad
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                {row.mode === "external" && isResult(row.status) && (
                  <div className="mt-5 rounded-control bg-canvas p-4 sm:p-5">
                    <ResultCheckForm
                      key={row.status}
                      applicationId={row.id}
                      check={checks.find(
                        (check) =>
                          check.applicationId === row.id &&
                          check.status === row.status,
                      )}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Todavía no registraste postulaciones."
          actions={
            <Link className={textLinkClass} href="/">
              Buscar oportunidades abiertas
            </Link>
          }
        >
          Si postulas en el sitio oficial de una organización, regístralo aquí
          para no perderle el rastro.
        </EmptyState>
      )}
    </div>
  );
}
