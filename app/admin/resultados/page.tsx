import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { AdminResultActions } from "@/components/admin-result-actions";
import { Sticker } from "@/components/stickers";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import { PageHeader, sectionTitleClass } from "@/components/ui/layout";
import { WorkspaceShell } from "@/components/workspace-shell";
import { listPendingResults } from "@/lib/achievements";
import { statusInfo } from "@/lib/application-status";
import { dateParts, formatShortDate, todayIso } from "@/lib/dates";
import { kindOf, kinds } from "@/lib/kinds";
import { requireOperator } from "@/lib/permissions";
import {
  getMonthResults,
  parseMonth,
  shiftMonth,
  type Milestone,
  type StepTotals,
} from "@/lib/results";
import { isSafeHttpUrl } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Resultados",
  robots: { index: false, follow: false },
};

const number = new Intl.NumberFormat("es-BO");

const milestones: { key: Milestone; label: string }[] = [
  { key: "entrevista", label: "Entrevista" },
  { key: "oferta", label: "Oferta" },
  { key: "seleccionada", label: "Seleccionada" },
];

const path: { key: keyof StepTotals; label: string; column: string }[] = [
  { key: "busqueda", label: "Buscaron con la frase", column: "Búsquedas" },
  { key: "ficha", label: "Abrieron una ficha", column: "Fichas" },
  { key: "guardada", label: "Guardaron", column: "Guardadas" },
  { key: "sitio_oficial", label: "Fueron al sitio oficial", column: "Sitio oficial" },
  { key: "postulacion", label: "Registraron una postulación", column: "Postulaciones" },
];

const kindByKey = new Map(
  Object.values(kinds).map((kind) => [kind.key, kind.plural]),
);

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string | string[] }>;
}) {
  const { user, role } = await requireOperator("/admin/resultados");
  const today = todayIso();
  const month = parseMonth((await searchParams).mes, today);
  const [{ totals, byKind, confirmed, declared }, pending] = await Promise.all([
    getMonthResults(month),
    listPendingResults(user.userId),
  ]);
  const { month: name, year } = dateParts(`${month}-01`);
  const largest = Math.max(1, ...path.map(({ key }) => totals[key]));
  const monthLink = (value: string) => `/admin/resultados?mes=${value}`;
  const arrow = buttonClass({ variant: "secondary", size: "icon" });

  return (
    <WorkspaceShell nav={<AdminNav canManagePeople={role === "admin"} />}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <PageHeader
          title={`Resultados de ${name} ${year}`}
          description="Quiénes llegaron a una entrevista o más, y el camino hasta ahí."
          actions={
            <>
              <Link
                className={arrow}
                href={monthLink(shiftMonth(month, -1))}
                aria-label="Mes anterior"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </Link>
              {month < today.slice(0, 7) && (
                <Link
                  className={arrow}
                  href={monthLink(shiftMonth(month, 1))}
                  aria-label="Mes siguiente"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Link>
              )}
            </>
          }
        />

        <section
          className="grid gap-6 rounded-panel bg-paper p-6 shadow-paper sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-8"
          aria-labelledby="confirmados"
        >
          <div>
            <h2 className="text-base font-bold text-ink" id="confirmados">
              Resultados confirmados
            </h2>
            <p className="mt-2 font-display text-[4.5rem] leading-[0.95] font-bold tracking-[-0.03em] text-ink">
              {number.format(confirmed.total)}
            </p>
            <p className="mt-3 max-w-[46ch] text-[15px] leading-6 text-body">
              Personas que llegaron a una entrevista o más, confirmado por la
              organización o comprobado por el equipo. Cada postulación cuenta
              una vez, en su etapa más alta del mes.
            </p>
          </div>
          <dl className="flex gap-6 sm:gap-8">
            {milestones.map(({ key, label }) => (
              <div key={key} className="flex flex-col-reverse">
                <dt className="text-[13px] text-body">{label}</dt>
                <dd className="font-meta text-3xl leading-tight font-bold">
                  {number.format(confirmed[key])}
                </dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line pt-4 text-[15px] leading-6 text-body sm:col-span-2">
            {declared.total === 0
              ? "Nadie anotó otro resultado por su cuenta este mes."
              : `Además, ${number.format(declared.total)} ${declared.total === 1 ? "resultado que anotó la propia persona" : "resultados que anotaron las propias personas"}, sin confirmar: ${milestones
                  .filter(({ key }) => declared[key])
                  .map(({ key, label }) => `${label.toLowerCase()}, ${number.format(declared[key])}`)
                  .join("; ")}.`}
          </p>
        </section>

        {pending.length > 0 && (
          <section aria-labelledby="por-confirmar">
            <h2 className={sectionTitleClass} id="por-confirmar">
              Por confirmar ({pending.length})
            </h2>
            <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-body">
              Confirma solo si lo viste en una fuente de la organización o ella
              te lo dijo. No pidas documentos: puede ser menor de edad.
            </p>
            <div className="mt-4 grid gap-4">
              {pending.map((row) => (
                <article
                  className="rounded-panel bg-paper p-5 shadow-paper sm:p-6"
                  key={`${row.application_id}-${row.status}`}
                >
                  <div className="flex items-start gap-4">
                    <Sticker
                      kind={kindOf(row.type).key}
                      className="size-12 shrink-0 -rotate-6"
                    />
                    <div className="min-w-0">
                      <h3 className="text-lg leading-snug font-bold tracking-[-0.02em]">
                        {row.person}: {statusInfo(row.status).label.toLowerCase()}
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-6 text-body">
                        <Link
                          className={textLinkClass}
                          href={`/oportunidades/${row.slug}`}
                        >
                          {row.title}
                        </Link>
                        , de {row.organization}. Enviado el{" "}
                        {formatShortDate(row.created_at)}.
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-7 break-words whitespace-pre-line text-ink">
                    {row.evidence}
                  </p>
                  {row.url && isSafeHttpUrl(row.url) && (
                    <a
                      className={`${textLinkClass} mt-2 inline-block max-w-full text-[15px] break-all`}
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {row.url}
                      <span className="sr-only"> (se abre en otra pestaña)</span>
                    </a>
                  )}
                  {row.own ? (
                    <p className="mt-4 text-sm text-muted">
                      Es tu resultado: lo tiene que revisar otra persona del
                      equipo.
                    </p>
                  ) : (
                    <AdminResultActions
                      applicationId={row.application_id}
                      status={row.status}
                    />
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="camino">
          <h2 className={sectionTitleClass} id="camino">
            El camino
          </h2>
          <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-body">
            Veces que pasó cada cosa en el mes, no personas: LinkUp no guarda
            quién buscó ni qué abrió. Las búsquedas y fichas se cuentan desde el
            24 de diciembre de 2026.
          </p>
          <ol className="mt-5 grid gap-4 rounded-panel bg-paper p-6 shadow-paper sm:p-8">
            {path.map(({ key, label }) => (
              <li
                key={key}
                className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-center"
              >
                <span className="text-[15px] text-ink">{label}</span>
                <span className="flex items-center gap-3">
                  <span
                    className="h-5 min-w-0.5 rounded-r-[4px] bg-teal"
                    style={{ width: `${(totals[key] / largest) * 82}%` }}
                    aria-hidden="true"
                  />
                  <b className="font-meta text-[15px] font-bold text-ink">
                    {number.format(totals[key])}
                  </b>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {byKind.length > 0 && (
          <section aria-labelledby="tipos">
            <h2 className={sectionTitleClass} id="tipos">
              Por tipo de oportunidad
            </h2>
            <div className="mt-4 overflow-x-auto rounded-panel bg-paper shadow-paper">
              <table className="w-full min-w-[620px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-line text-[13px] text-muted">
                    <th className="px-6 py-3 font-medium" scope="col">
                      Tipo
                    </th>
                    {path.map(({ key, column }) => (
                      <th className="px-4 py-3 text-right font-medium" key={key} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {byKind.map(([kind, row]) => (
                    <tr className="border-b border-line last:border-0" key={kind}>
                      <th className="px-6 py-2.5 font-bold text-ink" scope="row">
                        <span className="flex items-center gap-3">
                          <Sticker kind={kind} className="size-8 shrink-0" />
                          {kindByKey.get(kind)}
                        </span>
                      </th>
                      {path.map(({ key }) => (
                        <td className="px-4 py-2.5 text-right tabular-nums" key={key}>
                          {number.format(row[key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </WorkspaceShell>
  );
}
