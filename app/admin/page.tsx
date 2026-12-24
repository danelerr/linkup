import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { AdminSubmissionActions } from "@/components/admin-submission-actions";
import { WorkspaceShell } from "@/components/workspace-shell";
import { Badge } from "@/components/ui/badge";
import { textLinkClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { countPendingResults } from "@/lib/achievements";
import { userRoleLabels } from "@/lib/application-status";
import { formatShortDate, getOrganizations } from "@/lib/catalog";
import { requireOperator } from "@/lib/permissions";
import type { SubmissionPayload } from "@/lib/submission-input";
import { getPilotMetrics, listPendingSubmissions } from "@/lib/user-data";
import { isSafeHttpUrl } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Operación",
  robots: { index: false, follow: false },
};

const kindLabel: Record<string, string> = {
  startup: "Startup nueva",
  opportunity: "Oportunidad",
  claim: "Gestionar startup",
  correction: "Corrección",
};

// What the main link of each kind of proposal points to.
const sourceLabel: Record<string, string> = {
  startup: "Sitio web",
  opportunity: "Publicación",
  claim: "Rol en la startup",
  correction: "Respaldo",
};

const factLabel =
  "text-[13px] font-medium text-muted";

function ExternalValue({ url }: { url: string | null }) {
  if (!url) return <span className="text-danger">URL inválida; no abrir</span>;
  return (
    <a
      className="inline-flex max-w-full items-center gap-1 break-all text-action hover:underline"
      href={url}
      target="_blank"
      rel="noreferrer"
    >
      {url}
      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

export default async function AdminPage() {
  const { user, role } = await requireOperator("/admin");
  const [rows, metrics, results] = await Promise.all([
    listPendingSubmissions(user.userId),
    getPilotMetrics(),
    countPendingResults(),
  ]);
  const pendingRows = rows.filter((row) => row.status === "pending");
  const organizations = await getOrganizations();
  const options = organizations.map(({ slug, name }) => ({ slug, name }));
  const stats = [
    { value: pendingRows.length, label: "envíos pendientes" },
    { value: metrics.users, label: "cuentas" },
    { value: metrics.applications, label: "postulaciones" },
    { value: metrics.progressed, label: "avances reportados" },
  ];
  return (
    <WorkspaceShell nav={<AdminNav canManagePeople={role === "admin"} />}>
      <div className="grid gap-10">
        <PageHeader
          eyebrow={`Operación · ${userRoleLabels[role] ?? role}`}
          title="Cola de revisión"
          description="Todo cambio queda asociado a una persona y un motivo. Se muestran hasta 100 envíos, del más antiguo al más reciente."
        />
        <section
          className="grid grid-cols-2 divide-line rounded-panel bg-paper sm:grid-cols-4 sm:divide-x"
          aria-label="Señales del piloto"
        >
          {stats.map((stat) => (
            <div className="p-4 sm:p-5" key={stat.label}>
              <strong className="block font-meta text-3xl leading-none font-bold tabular-nums">
                {stat.value}
              </strong>
              <span className="mt-1.5 block text-[13px] text-body">
                {stat.label}
              </span>
            </div>
          ))}
        </section>

        {results > 0 && (
          <p className="text-base text-body">
            También hay{" "}
            <Link
              className={textLinkClass}
              href="/admin/resultados#por-confirmar"
            >
              {results === 1
                ? "un resultado por confirmar"
                : `${results} resultados por confirmar`}
            </Link>
            .
          </p>
        )}

        {pendingRows.length ? (
          <div className="grid gap-4">
            {pendingRows.map((row) => {
              const payload = (row.payload ?? {}) as SubmissionPayload;
              const suggested =
                payload.organizationSlug ??
                organizations.find(
                  (organization) =>
                    organization.name.toLocaleLowerCase() ===
                    row.organizationName.toLocaleLowerCase(),
                )?.slug;
              // Proposals sent before payload existed have none of these.
              const newStartup =
                row.kind === "opportunity" && !payload.organizationSlug;
              return (
                <article
                  className="rounded-panel bg-paper p-5 sm:p-6"
                  key={row.id}
                >
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          tone={row.kind === "claim" ? "warning" : "info"}
                        >
                          {kindLabel[row.kind] ?? row.kind}
                          {payload.opportunityType &&
                            ` · ${payload.opportunityType}`}
                        </Badge>
                        {payload.represents && (
                          <Badge tone="warning">Dice representarla</Badge>
                        )}
                      </div>
                      <h2 className="mt-2 text-lg font-semibold tracking-[-0.02em]">
                        {row.opportunityTitle || row.organizationName}
                      </h2>
                      {row.opportunityTitle && (
                        <p className="text-sm text-body">
                          {row.organizationName}
                          {newStartup && " · startup nueva"}
                        </p>
                      )}
                    </div>
                    <time className="font-meta text-[13px] text-muted">
                      {formatShortDate(row.createdAt.toISOString().slice(0, 10))}
                    </time>
                  </header>
                  <dl className="mt-4 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
                    <div className="min-w-0">
                      <dt className={factLabel}>Contacto</dt>
                      <dd className="mt-0.5 break-all">{row.contactEmail}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className={factLabel}>
                        {sourceLabel[row.kind] ?? "Fuente"}
                      </dt>
                      <dd className="mt-0.5">
                        <ExternalValue
                          url={
                            isSafeHttpUrl(row.sourceUrl) ? row.sourceUrl : null
                          }
                        />
                      </dd>
                    </div>
                    {row.websiteUrl && row.kind !== "startup" && (
                      <div className="min-w-0">
                        <dt className={factLabel}>Sitio de la startup</dt>
                        <dd className="mt-0.5">
                          <ExternalValue
                            url={
                              isSafeHttpUrl(row.websiteUrl)
                                ? row.websiteUrl
                                : null
                            }
                          />
                        </dd>
                      </div>
                    )}
                    {payload.startupDescription && (
                      <div className="sm:col-span-2">
                        <dt className={factLabel}>Qué hace la startup</dt>
                        <dd className="mt-0.5 leading-6 text-body">
                          {payload.startupDescription}
                        </dd>
                      </div>
                    )}
                    {payload.represents && (
                      <div className="min-w-0 sm:col-span-2">
                        <dt className={factLabel}>Su rol en la startup</dt>
                        <dd className="mt-0.5">
                          <ExternalValue
                            url={
                              payload.roleUrl && isSafeHttpUrl(payload.roleUrl)
                                ? payload.roleUrl
                                : null
                            }
                          />
                        </dd>
                      </div>
                    )}
                    {row.notes && (
                      <div className="sm:col-span-2">
                        <dt className={factLabel}>Comentario</dt>
                        <dd className="mt-0.5 leading-6 text-body">
                          {row.notes}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <AdminSubmissionActions
                    id={row.id}
                    kind={row.kind}
                    suggestedSlug={suggested}
                    needsStartup={newStartup}
                    organizations={options}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No hay envíos pendientes.">
            {metrics.submissions} recibidos en total. Los nuevos aparecerán
            aquí.
          </EmptyState>
        )}
      </div>
    </WorkspaceShell>
  );
}
