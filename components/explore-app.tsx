"use client";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { StateIcon } from "@/components/state-icon";
import { Sticker } from "@/components/stickers";
import { Torn } from "@/components/torn";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { containerClass } from "@/components/ui/layout";
import { StartupLogo } from "@/components/ui/startup-logo";
import { cx } from "@/lib/cx";
import { modalities, opportunityTypes } from "@/lib/catalog-types";
import { closingLabel } from "@/lib/dates";
import { kindOf, kinds } from "@/lib/kinds";
import {
  directoryHref,
  filterParams,
  parseFilters,
  type DirectoryFilters,
} from "@/lib/directory-filters";
import type { DirectoryPage, DirectoryResult } from "@/lib/directory";

const filterKeys = ["industria", "area", "tipo", "modalidad", "nivel"] as const;

export function ExploreApp({
  filters,
  data,
}: {
  filters: DirectoryFilters;
  data: DirectoryPage;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // `sent` is the normalized query this search box last navigated to. When the URL
  // catches up with it, keep what the person typed meanwhile (a trailing space,
  // more letters); any other URL change, such as going back, replaces the text.
  const [search, setSearch] = useState({
    value: filters.q,
    source: filters.q,
    sent: filters.q,
  });
  if (search.source !== filters.q)
    setSearch(
      filters.q === search.sent
        ? { ...search, source: filters.q }
        : { value: filters.q, source: filters.q, sent: filters.q },
    );
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const dialog = useRef<HTMLDialogElement>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const href = directoryHref({ ...filters, pagina: data.page });
  const active = filterKeys.filter((key) => filters[key]);
  const searching = Boolean(filters.q || active.length || filters.abiertas);
  const alertHref = `/para-ti/alertas?${filterParams({ ...filters, pagina: 1 })}`;
  const pages = Math.ceil(data.total / data.pageSize);
  const firstIdle = data.rows.findIndex((row) => row.openingCount === 0);
  const idleHeadingAt = firstIdle > 0 || data.page > 1 ? firstIdle : -1;
  // Below startups that are hiring, the ones without openings start folded
  // into one line. Every later page holds only those, so "Siguiente" waits
  // until they are shown. The choice resets when the search changes.
  const [idleShownFor, setIdleShownFor] = useState("");
  const idleCollapsed = firstIdle > 0 && idleShownFor !== href;
  const idleTotal = data.total - data.hiring;
  const visibleRows = idleCollapsed ? data.rows.slice(0, firstIdle) : data.rows;
  const idleHeading = useRef<HTMLHeadingElement>(null);
  const split = firstIdle < 0 ? visibleRows.length : firstIdle;
  const hiringRows = visibleRows.slice(0, split);
  const idleRows = visibleRows.slice(split);
  const focusIdleHeading = useRef(false);

  function navigate(change: Partial<DirectoryFilters>, replace = false) {
    clearTimeout(searchTimer.current);
    const next = { ...filters, q: search.value, pagina: 1, ...change };
    const sent = parseFilters({ q: next.q }).q;
    setSearch((current) => ({ ...current, sent }));
    const target = directoryHref(next);
    startTransition(() =>
      replace
        ? router.replace(target, { scroll: false })
        : router.push(target, { scroll: false }),
    );
  }
  useEffect(() => () => clearTimeout(searchTimer.current), []);
  useEffect(() => {
    // The expand button disappears; keep keyboard focus on what it revealed.
    if (!idleCollapsed && focusIdleHeading.current) {
      focusIdleHeading.current = false;
      idleHeading.current?.focus();
    }
  }, [idleCollapsed]);
  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
    else if (!open && element?.open) element.close();
  }, [open]);
  function entityHref(path: string) {
    return `${path}?from=${encodeURIComponent(href)}`;
  }

  return (
    <section aria-labelledby="explore-title">
      <div className="grain bg-sun pb-12 sm:pb-16">
        <div className={cx(containerClass, "pt-9 sm:pt-16")}>
          <header className="max-w-3xl">
            <h1
              id="explore-title"
              className="text-[2.5rem] leading-[1] font-bold tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]"
            >
              Organizaciones que publican en LinkUp
            </h1>
            <CatalogPulse catalog={data.catalog} />
          </header>

          <form
            role="search"
            className="mt-8 sm:mt-10"
            onSubmit={(event) => {
              event.preventDefault();
              navigate({ q: search.value }, true);
            }}
          >
            <div className="relative flex h-14 items-center gap-3 overflow-hidden rounded-full bg-paper px-5 text-muted shadow-[0_3px_0_rgb(15_49_81/0.12)] transition focus-within:ring-4 focus-within:ring-navy/40 sm:h-16 sm:gap-3.5 sm:px-6">
              <Search
                className="size-5 shrink-0"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <label className="sr-only" htmlFor="directory-search">
                Buscar en LinkUp
              </label>
              <input
                id="directory-search"
                type="search"
                className="h-full w-full min-w-0 bg-transparent text-base font-medium text-ink outline-none placeholder:text-muted/80 sm:text-[17px]"
                value={search.value}
                onChange={(event) => {
                  const value = event.target.value;
                  setSearch((current) => ({ ...current, value }));
                  clearTimeout(searchTimer.current);
                  searchTimer.current = setTimeout(
                    () => navigate({ q: value }, true),
                    300,
                  );
                }}
                placeholder="Busca una organización o un tema"
                autoComplete="off"
                enterKeyHint="search"
                maxLength={120}
              />
              {search.value && (
                <button
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
                  type="button"
                  onClick={() => {
                    setSearch((current) => ({ ...current, value: "" }));
                    navigate({ q: "" }, true);
                  }}
                  aria-label="Limpiar búsqueda"
                >
                  <X className="size-[18px]" aria-hidden="true" />
                </button>
              )}
              {pending && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden"
                  aria-hidden="true"
                >
                  <span className="block h-full w-2/5 link-gradient animate-link-sweep" />
                </span>
              )}
            </div>
          </form>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div
              className="inline-flex rounded-full bg-white/60 p-1"
              role="group"
              aria-label="Qué organizaciones mostrar"
            >
              {(
                [
                  ["", "Todas"],
                  ["1", "Con algo abierto"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={filters.abiertas === value}
                  onClick={() =>
                    filters.abiertas !== value && navigate({ abiertas: value })
                  }
                  className={cx(
                    "min-h-11 rounded-full px-4 text-[15px] font-bold transition-colors",
                    filters.abiertas === value
                      ? "bg-paper text-ink"
                      : "text-body hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              className={cx(
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-bold transition-colors",
                active.length
                  ? "bg-paper text-ink"
                  : "text-ink hover:bg-white/50",
              )}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => {
                setDraft(filters);
                setOpen(true);
              }}
            >
              <StateIcon state={open ? "close" : "filters"} />
              Filtros
              {active.length > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-navy font-meta text-xs text-white">
                  <span className="sr-only">activos: </span>
                  {active.length}
                </span>
              )}
            </button>
          </div>

          <dialog
            ref={dialog}
            onClose={() => setOpen(false)}
            aria-labelledby="filters-title"
            className="m-auto max-h-[92dvh] w-[min(540px,calc(100vw-2rem))] overflow-y-auto rounded-[28px] bg-paper text-ink shadow-popover max-sm:mb-0 max-sm:w-full max-sm:max-w-full max-sm:rounded-b-none"
          >
            <form
              className="grid gap-7 p-6 sm:p-8"
              onSubmit={(event) => {
                event.preventDefault();
                navigate(draft);
                setOpen(false);
              }}
            >
              <div className="flex items-center justify-between">
                <h2
                  id="filters-title"
                  className="text-2xl font-bold tracking-[-0.02em]"
                >
                  Filtros
                </h2>
                <button
                  className="grid size-11 place-items-center rounded-full bg-canvas text-ink transition-colors hover:bg-surface"
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar filtros"
                >
                  <StateIcon state="close" />
                </button>
              </div>
              {/* The kind of opportunity is picked by its sticker. */}
              <fieldset>
                <legend className="mb-3 text-sm font-bold text-ink">
                  Tipo de oportunidad
                </legend>
                <div className="flex flex-wrap gap-2">
                  {opportunityTypes.map((type) => {
                    const kind = kinds[type];
                    const on = draft.tipo === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setDraft({ ...draft, tipo: on ? "" : type })
                        }
                        className={cx(
                          "inline-flex min-h-11 items-center gap-2 rounded-full py-1 pr-4 pl-1 text-sm font-bold transition-[rotate,background-color] duration-200",
                          on
                            ? "-rotate-2 bg-sun"
                            : "bg-canvas hover:-rotate-1 hover:bg-surface",
                        )}
                      >
                        <Sticker kind={kind.key} className="size-9" />
                        {kind.plural}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-3 text-sm font-bold text-ink">
                  Modalidad
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(["", ...modalities] as const).map((modality) => {
                    const on = draft.modalidad === modality;
                    return (
                      <button
                        key={modality || "any"}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setDraft({ ...draft, modalidad: modality })
                        }
                        className={cx(
                          "min-h-11 rounded-full px-4 text-sm font-bold transition-colors",
                          on
                            ? "bg-navy text-white"
                            : "bg-canvas text-ink hover:bg-surface",
                        )}
                      >
                        {modality || "Cualquiera"}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {(
                [
                  ["industria", "Industria", data.facets.industries],
                  ["area", "Área", data.facets.areas],
                  ["nivel", "Experiencia", data.facets.levels],
                ] as const
              ).map(([key, label, options]) => (
                <label className="grid gap-2" key={key}>
                  <span className="text-sm font-bold text-ink">{label}</span>
                  <Select
                    value={draft[key]}
                    onChange={(next) => setDraft({ ...draft, [key]: next })}
                    options={[
                      { value: "", label: "Cualquiera" },
                      ...[
                        ...new Set([
                          ...options,
                          ...(draft[key] ? [draft[key]] : []),
                        ]),
                      ].map((value) => ({ value, label: value })),
                    ]}
                  />
                </label>
              ))}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  className={buttonClass({ variant: "secondary" })}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      industria: "",
                      area: "",
                      tipo: "",
                      modalidad: "",
                      nivel: "",
                    })
                  }
                >
                  Limpiar
                </button>
                <button className={buttonClass()}>Ver resultados</button>
              </div>
            </form>
          </dialog>

          {active.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Filtros activos">
              {active.map((key) => (
                <button
                  key={key}
                  type="button"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-navy pr-3 pl-4 text-[15px] font-bold text-white transition-transform hover:-rotate-2"
                  onClick={() => navigate({ [key]: "" })}
                  aria-label={`Quitar filtro ${filters[key]}`}
                >
                  {filters[key]}
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative">
      <Torn color="var(--color-sun)" shift={-150} />
      <div className={cx(containerClass, "pt-12 pb-28")}>
        <div className="flex min-h-11 items-center justify-between gap-3">
          <p
            className="font-meta text-[13px] font-semibold tracking-[0.02em] text-muted"
            role="status"
          >
            {pending
              ? "Buscando…"
              : `${data.total} ${data.total === 1 ? "organización" : "organizaciones"} y ${data.opportunityCount} ${data.opportunityCount === 1 ? "oportunidad" : "oportunidades"}`}
          </p>
          <div className="flex items-center gap-1">
            <Select
              variant="ghost"
              aria-label="Ordenar resultados"
              value={filters.orden}
              onChange={(orden) => navigate({ orden })}
              options={[
                { value: "recientes", label: "Recientes" },
                { value: "nombre", label: "A–Z" },
              ]}
            />
            <Link
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-action transition-colors hover:bg-action/5"
              href={alertHref}
            >
              <Bell className="size-4" aria-hidden="true" />
              <span className="max-sm:sr-only">Crear alerta</span>
            </Link>
          </div>
        </div>

        <div
          className={cx(
            "transition-opacity duration-150",
            pending && "opacity-60",
          )}
          aria-busy={pending}
        >
          {data.rows.length === 0 ? (
            <NoResults
              searching={searching}
              query={filters.q}
              facets={data.facets}
              alertHref={alertHref}
            />
          ) : (
            <>
              {hiringRows.length > 0 && (
                <ol className={gridClass}>
                  {hiringRows.map((row, index) => (
                    <li key={row.organization.id} className="flex">
                      <StartupCard
                        {...row}
                        index={index}
                        today={data.today}
                        entityHref={entityHref}
                      />
                    </li>
                  ))}
                  {data.page === pages && idleTotal === 0 && (
                    <AddTile after={hiringRows.length} />
                  )}
                </ol>
              )}
              {idleRows.length > 0 && (
                <>
                  {idleHeadingAt >= 0 && (
                    <h2
                      ref={idleHeading}
                      tabIndex={-1}
                      className={cx(
                        "mb-6 text-2xl font-bold tracking-[-0.02em]",
                        hiringRows.length > 0 && "mt-14",
                      )}
                    >
                      Sin nada abierto ahora
                    </h2>
                  )}
                  <ol className={gridClass}>
                    {idleRows.map((row, index) => (
                      <li key={row.organization.id} className="flex">
                        <StartupCard
                          {...row}
                          index={index + hiringRows.length}
                          today={data.today}
                          entityHref={entityHref}
                        />
                      </li>
                    ))}
                    {data.page === pages && <AddTile after={idleRows.length} />}
                  </ol>
                </>
              )}
              {idleCollapsed && (
                <button
                  type="button"
                  aria-expanded={false}
                  onClick={() => {
                    focusIdleHeading.current = true;
                    setIdleShownFor(href);
                  }}
                  className="mt-10 flex min-h-16 w-full items-center justify-between gap-3 rounded-panel border-2 border-dashed border-line-strong px-6 py-4 text-left text-[15px] text-body transition-colors hover:border-navy hover:text-ink"
                >
                  <span>
                    {idleTotal} {idleTotal === 1 ? "organización" : "organizaciones"} sin
                    nada abierto ahora
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-action">
                    Mostrar
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        {pages > 1 && !(idleCollapsed && data.page === 1) && (
          <nav
            className="mt-8 flex items-center justify-between gap-4 text-sm font-semibold"
            aria-label="Páginas del directorio"
          >
            {data.page > 1 ? (
              <Link
                className={buttonClass({ variant: "secondary", size: "sm" })}
                href={directoryHref({ ...filters, pagina: data.page - 1 })}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Anterior
              </Link>
            ) : (
              <span />
            )}
            {idleCollapsed ? (
              <span />
            ) : (
              <span className="font-meta text-[13px] text-muted">
                Página {data.page} de {pages}
              </span>
            )}
            {data.page < pages && !idleCollapsed ? (
              <Link
                className={buttonClass({ variant: "secondary", size: "sm" })}
                href={directoryHref({ ...filters, pagina: data.page + 1 })}
              >
                Siguiente
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
        {data.hasDemo && (
          <p className="mt-8 text-center text-xs text-muted">
            Incluye organizaciones y oportunidades de ejemplo, que no son reales.
          </p>
        )}
      </div>
      </div>
    </section>
  );
}

function CatalogPulse({ catalog }: { catalog: DirectoryPage["catalog"] }) {
  const figure = "font-meta text-[1.0625rem] font-bold text-ink tabular-nums";
  if (!catalog.startups)
    return (
      <p className="mt-4 text-base text-body sm:text-lg">
        Organizaciones y las oportunidades que tienen abiertas.
      </p>
    );
  return (
    <p className="mt-4 text-base text-body sm:text-lg">
      <span className={figure}>{catalog.openings}</span>{" "}
      {catalog.openings === 1
        ? "oportunidad abierta"
        : "oportunidades abiertas"}{" "}
      en <span className={figure}>{catalog.startups}</span>{" "}
      {catalog.startups === 1 ? "organización" : "organizaciones"}
      {catalog.newThisWeek > 0 && (
        <>
          {", "}
          <span className={figure}>{catalog.newThisWeek}</span>{" "}
          {catalog.newThisWeek === 1 ? "nueva" : "nuevas"} esta semana
        </>
      )}
      .
    </p>
  );
}

const gridClass =
  "mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";
const cardTilts = [-0.8, 0.6, -0.3, 0.9, -0.6, 0.4];
const cardTapes = [
  { x: "30%", r: "-3deg", color: "rgb(255 210 63 / 0.8)" },
  { x: "56%", r: "2.5deg", color: "rgb(17 144 157 / 0.4)" },
  { x: "40%", r: "-1.5deg", color: "rgb(194 59 34 / 0.34)" },
];

/**
 * A startup as a card: logo, name, what it does and, below, the openings that
 * match the search as strips tinted by their kind (docs/marca.md).
 */
function StartupCard({
  organization,
  matchingOpportunities,
  openingCount,
  today,
  index,
  entityHref,
}: DirectoryResult & {
  today: string;
  index: number;
  entityHref: (path: string) => string;
}) {
  const startupHref = entityHref(`/organizaciones/${organization.slug}`);
  const place = [organization.industry, organization.city && `en ${organization.city}`]
    .filter(Boolean)
    .join(", ");
  return (
    <article
      className="taped flex w-full flex-col rounded-panel bg-paper p-6 pt-8 shadow-paper transition-[rotate,translate] duration-300 rotate-(--tilt) hover:-translate-y-1 hover:rotate-0 motion-reduce:transition-none"
      style={
        {
          "--tilt": `${cardTilts[index % cardTilts.length]}deg`,
          "--tape-x": cardTapes[index % cardTapes.length].x,
          "--tape-r": cardTapes[index % cardTapes.length].r,
          "--tape-color": cardTapes[index % cardTapes.length].color,
        } as CSSProperties
      }
    >
      <div className="flex items-start gap-4">
        <StartupLogo
          monogram={organization.monogram}
          logoUrl={organization.logoUrl}
          size={56}
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl leading-tight font-bold tracking-[-0.02em]">
            {/* The whole card opens the startup; its openings sit above. */}
            <Link
              className="after:absolute after:inset-0 after:rounded-panel"
              href={startupHref}
            >
              {organization.name}
            </Link>
          </h2>
          {/* Jotted next to the name, like a note in the margin. */}
          <p
            className={cx(
              "hand mt-1.5 text-[17px]",
              openingCount ? "text-action" : "text-muted",
            )}
          >
            {openingCount
              ? `${openingCount} ${openingCount === 1 ? "abierta" : "abiertas"}`
              : "nada abierto ahora"}
          </p>
        </div>
      </div>
      <p className="mt-4 line-clamp-3 text-[15px] leading-6 text-body">
        {organization.shortDescription}
      </p>
      {place && <p className="mt-2 text-[13px] text-muted">{place}</p>}
      {matchingOpportunities.length > 0 && (
        <ul
          className="relative z-10 mt-5 grid grid-cols-[minmax(0,1fr)] gap-2"
          aria-label={`Oportunidades en ${organization.name}`}
        >
          {matchingOpportunities.map((opportunity) => {
            const kind = kindOf(opportunity.type);
            const closing = closingLabel(opportunity.closesAt, today);
            return (
              <li key={opportunity.id}>
                <Link
                  href={entityHref(`/oportunidades/${opportunity.slug}`)}
                  className="flex items-center gap-3 rounded-panel px-3 py-2.5 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{ background: `var(--color-${kind.key}-tint)` }}
                >
                  <Sticker
                    kind={kind.key}
                    className="size-10 shrink-0 drop-shadow-[0_2px_0_rgb(15_49_81/0.16)]"
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-[15px] leading-5 font-bold text-ink">
                      {opportunity.title}
                    </span>
                    <span
                      className={cx(
                        "block text-[13px]",
                        closing?.urgent ? "font-bold text-hot" : "text-body",
                      )}
                    >
                      {closing?.text ?? "Sin fecha de cierre"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {openingCount > matchingOpportunities.length && (
        <Link
          className="relative z-10 mt-3 inline-flex items-center gap-1.5 self-start py-1.5 text-[13px] font-bold text-action hover:underline"
          href={startupHref}
        >
          Ver las {openingCount} oportunidades
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

/** Fills what is left of the last row with the way to add one that is missing. */
function AddTile({ after }: { after: number }) {
  return (
    <li
      className={cx(
        "flex",
        after % 2 === 0 && "sm:max-lg:col-span-2",
        after % 3 === 0 && "lg:col-span-3",
        after % 3 === 1 && "lg:col-span-2",
      )}
    >
      <Link
        className="group flex w-full flex-col items-start justify-center rounded-panel border-2 border-dashed border-line-strong p-6 transition-colors hover:border-navy sm:p-8"
        href="/agregar?tipo=organizacion"
      >
        <span className="font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-ink">
          ¿Falta una organización?
        </span>
        <span className="mt-1.5 text-base text-body">
          Cuéntanos cuál. La revisamos y la publicamos.
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-action group-hover:underline">
          Agregarla
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

function NoResults({
  searching,
  query,
  facets,
  alertHref,
}: {
  searching: boolean;
  query: string;
  facets: DirectoryPage["facets"];
  alertHref: string;
}) {
  if (!searching)
    return (
      <div className="rounded-panel border-2 border-dashed border-line-strong px-6 py-16 text-center">
        <p className="font-display text-2xl font-bold tracking-[-0.02em]">
          Todavía no hay organizaciones publicadas.
        </p>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-body">
          Si conoces una, agrégala. La revisamos antes de publicarla.
        </p>
        <Link
          className={buttonClass({ className: "mt-6" })}
          href="/agregar?tipo=organizacion"
        >
          Agregar una organización
        </Link>
      </div>
    );
  const suggestions = [
    ...facets.areas.map((value) => ({ key: "area", value })),
    ...facets.industries.map((value) => ({ key: "industria", value })),
  ].slice(0, 6);
  return (
    <div className="mt-6 rounded-panel border-2 border-dashed border-line-strong px-6 py-14 text-center">
      <p className="font-display text-2xl font-bold tracking-[-0.02em] text-balance">
        No encontramos resultados
        {query ? (
          <>
            {" "}
            para <q className="text-action">{query}</q>
          </>
        ) : (
          " con estos filtros"
        )}
        .
      </p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-body">
        Quita un filtro, prueba una palabra más general o crea una alerta y te
        avisamos cuando aparezca algo.
      </p>
      {suggestions.length > 0 && (
        <div className="mt-6">
          <p className="text-[13px] font-medium text-muted">
            Prueba con
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {suggestions.map((item) => (
              <Link
                key={`${item.key}-${item.value}`}
                className="inline-flex min-h-10 items-center rounded-full bg-sun px-4 text-sm font-bold text-ink transition-transform hover:-rotate-2"
                href={directoryHref({ [item.key]: item.value })}
              >
                {item.value}
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Link className={buttonClass({ variant: "secondary" })} href="/organizaciones">
          Quitar búsqueda y filtros
        </Link>
        <Link className={textLinkClass} href={alertHref}>
          Avisarme cuando haya coincidencias
        </Link>
      </div>
    </div>
  );
}
