import Link from "next/link";
import { ArrowRight, Plus, Search } from "lucide-react";
import { AdminNav } from "@/components/admin-nav";
import { Notice } from "@/components/detail";
import { WorkspaceShell } from "@/components/workspace-shell";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { Select } from "@/components/ui/select";
import { requireOperator } from "@/lib/permissions";
import { ensureCatalog } from "@/lib/catalog";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { normalizeText } from "@/lib/catalog-types";
import { cx } from "@/lib/cx";
import { formatDayMonth, todayIso } from "@/lib/dates";

export const metadata = {
  title: "Catálogo",
  robots: { index: false, follow: false },
};

const statusLabels: Record<string, { label: string; tone: BadgeTone }> = {
  published: { label: "Publicado", tone: "success" },
  expired: { label: "Vencida", tone: "warning" },
  closed: { label: "Cerrado", tone: "neutral" },
  draft: { label: "Borrador", tone: "warning" },
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { role } = await requireOperator("/admin/catalogo");
  await ensureCatalog();
  const query = await searchParams;
  const value = (key: string) => typeof query[key] === "string" ? query[key] : "";
  const page = Math.max(
    1,
    Math.min(10000, Math.floor(Number(value("pagina")) || 1)),
  );
  const q = value("q").trim().slice(0, 120);
  const kind = ["startup", "opportunity"].includes(value("registro")) ? value("registro") : "";
  const status = Object.hasOwn(statusLabels, value("estado")) ? value("estado") : "";
  const needsReview = value("revision") === "pendiente";
  const submissionId = value("envio");
  const today = todayIso();
  const filter = `%${normalizeText(q).replace(/[\\%_]/g, "\\$&")}%`;
  const { rows } = await getDb().execute<{
    slug: string;
    title: string;
    status: string;
    kind: string;
    closes_at: string | null;
    verified_at: string | null;
  }>(sql`
    SELECT slug, title, status, kind, closes_at::text, verified_at FROM (
      SELECT slug, name AS title, status, updated_at, search_text, 'startup' AS kind,
        null::date AS closes_at, data->>'verifiedAt' AS verified_at
      FROM catalog_organizations
      UNION ALL
      SELECT slug, title, CASE WHEN status = 'published' AND closes_at < ${today}
        THEN 'expired' ELSE status END, updated_at, search_text, 'opportunity',
        closes_at, data->>'verifiedAt'
      FROM catalog_opportunities
    ) records
    WHERE search_text LIKE ${filter}
      ${kind ? sql`AND kind = ${kind}` : sql``}
      ${status ? sql`AND status = ${status}` : sql``}
      ${needsReview ? sql`AND status IN ('draft', 'published')
        AND (verified_at IS NULL OR verified_at <= to_char(${today}::date - 30, 'YYYY-MM-DD'))` : sql``}
    ORDER BY updated_at DESC, kind, slug
    LIMIT 41 OFFSET ${(page - 1) * 40}`);
  const review = submissionId ? `&envio=${encodeURIComponent(submissionId)}` : "";
  const filtered = Boolean(q || kind || status || needsReview);
  function pageHref(target: number) {
    const params = new URLSearchParams({ pagina: String(target) });
    if (q) params.set("q", q);
    if (kind) params.set("registro", kind);
    if (status) params.set("estado", status);
    if (needsReview) params.set("revision", "pendiente");
    if (submissionId) params.set("envio", submissionId);
    return `?${params}`;
  }
  return (
    <WorkspaceShell nav={<AdminNav canManagePeople={role === "admin"} />}>
      <div className="grid gap-8">
        <PageHeader
          eyebrow="Operación"
          title="Catálogo"
          description="Edita fichas, comprueba sus fuentes y publica los borradores."
          actions={
            <>
              <Link
                className={buttonClass({ size: "sm" })}
                href="/admin/catalogo/editar?tipo=startup"
              >
                <Plus className="size-4" aria-hidden="true" />
                Organización
              </Link>
              <Link
                className={buttonClass({ variant: "secondary", size: "sm" })}
                href="/admin/catalogo/editar?tipo=opportunity"
              >
                <Plus className="size-4" aria-hidden="true" />
                Oportunidad
              </Link>
            </>
          }
        />
        {submissionId && (
          <Notice>
            Selecciona el registro al que corresponde la corrección. Al guardar
            sus cambios, se aprobará el envío.
          </Notice>
        )}
        <form className="grid gap-2" role="search">
          {submissionId && (
            <input type="hidden" name="envio" value={submissionId} />
          )}
          <label className="sr-only" htmlFor="catalog-search">
            Buscar en el catálogo
          </label>
          <div className="flex gap-2">
            <input
              id="catalog-search"
              className={cx(controlClass, "min-w-0")}
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Nombre, título o contenido"
            />
            <button
              type="submit"
              className={buttonClass({ variant: "secondary", className: "shrink-0" })}
            >
              <Search className="size-4" aria-hidden="true" />
              Buscar
            </button>
          </div>
          {/* Each key carries the filter in the URL, so Back and Forward show
              the value that page was loaded with. */}
          <div className="grid gap-2 lg:grid-cols-3">
            <Select
              key={`registro-${kind}`}
              name="registro"
              defaultValue={kind}
              aria-label="Tipo de registro"
              options={[
                { value: "", label: "Todos los registros" },
                { value: "startup", label: "Organizaciones" },
                { value: "opportunity", label: "Oportunidades" },
              ]}
            />
            <Select
              key={`estado-${status}`}
              name="estado"
              defaultValue={status}
              aria-label="Estado de publicación"
              options={[
                { value: "", label: "Todos los estados" },
                ...Object.entries(statusLabels).map(([value, { label }]) => ({
                  value,
                  label,
                })),
              ]}
            />
            <Select
              key={`revision-${needsReview}`}
              name="revision"
              defaultValue={needsReview ? "pendiente" : ""}
              aria-label="Fecha de revisión"
              options={[
                { value: "", label: "Cualquier revisión" },
                { value: "pendiente", label: "Sin revisar en 30 días" },
              ]}
            />
          </div>
        </form>
        {rows.length ? (
          <ul className="divide-y divide-line rounded-panel bg-paper">
            {rows.slice(0, 40).map((row) => {
              const badge = statusLabels[row.status] ?? statusLabels.draft;
              return (
                <li key={`${row.kind}:${row.slug}`}>
                  <Link
                    className="group flex items-center gap-4 p-4 transition-colors hover:bg-surface sm:px-5"
                    href={`/admin/catalogo/editar?tipo=${row.kind}&slug=${row.slug}${review}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold group-hover:text-action">
                        {row.title}
                      </span>
                      <span className="font-meta text-[13px] text-muted">
                        {row.kind === "startup" ? "Organización" : "Oportunidad"}
                        {row.verified_at && ` · Revisada el ${formatDayMonth(row.verified_at, today)}`}
                        {row.closes_at && ` · Cierre el ${formatDayMonth(row.closes_at, today)}`}
                      </span>
                    </span>
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    <ArrowRight
                      className="size-4 shrink-0 text-action"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title={filtered ? "No hay registros con esos filtros." : "Todavía no hay registros."}
          />
        )}
        {(page > 1 || rows.length > 40) && (
          <nav
            className="flex items-center justify-between gap-4"
            aria-label="Páginas del catálogo"
          >
            <Link
              className={cx(
                buttonClass({ variant: "secondary", size: "sm" }),
                page === 1 && "invisible",
              )}
              href={pageHref(page - 1)}
            >
              Anterior
            </Link>
            <span className="font-meta text-[13px] text-muted">
              Página {page}
            </span>
            <Link
              className={cx(
                buttonClass({ variant: "secondary", size: "sm" }),
                rows.length <= 40 && "invisible",
              )}
              href={pageHref(page + 1)}
            >
              Siguiente
            </Link>
          </nav>
        )}
      </div>
    </WorkspaceShell>
  );
}
