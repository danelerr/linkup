import type { Metadata } from "next";
import { ArrowRight, Bell, Search } from "lucide-react";
import Link from "next/link";
import {
  AlertForm,
  DeleteAlertButton,
  MarkAlertsRead,
} from "@/components/alert-form";
import { Badge } from "@/components/ui/badge";
import {
  EmptyState,
  PageHeader,
  sectionTitleClass,
} from "@/components/ui/layout";
import { requireSyncedUser } from "@/lib/current-user";
import { listSavedSearches } from "@/lib/user-data";
import { listNotifications } from "@/lib/alerts";
import { getEmailNotices, remindersEnabled } from "@/lib/notices";
import { parseFilters, filterParams } from "@/lib/directory-filters";

export const metadata: Metadata = {
  title: "Alertas",
  robots: { index: false, follow: false },
};


export default async function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = filterParams(parseFilters(params));
  const user = await requireSyncedUser(`/para-ti/alertas?${filters}`);
  const alerts = await listSavedSearches(user.userId);
  const notifications = await listNotifications(user.userId);
  const emailed = remindersEnabled() && (await getEmailNotices(user.userId));
  const unread = notifications.filter((item) => !item.read_at).length;
  return (
    <div className="grid gap-10">
      <PageHeader
        title="Alertas"
        description={
          emailed
            ? "Guarda una búsqueda y te avisamos por correo y aquí cuando haya oportunidades nuevas que coincidan."
            : "Guarda una búsqueda y aquí verás las oportunidades nuevas que coincidan. No te enviamos correos."
        }
      />
      <AlertForm initialFilters={Object.fromEntries(filters.entries())} />

      {notifications.length > 0 && (
        <section>
          <div className="flex items-center justify-between gap-4">
            <h2 className={sectionTitleClass}>
              Nuevas coincidencias
              {unread > 0 && (
                <Badge tone="info" className="ml-2 align-middle">
                  {unread} sin leer
                </Badge>
              )}
            </h2>
            {unread > 0 && <MarkAlertsRead />}
          </div>
          <ul className="mt-4 grid gap-3">
            {notifications.map((item) => (
              <li key={item.id}>
                <Link
                  className="group flex items-center justify-between gap-4 rounded-panel bg-paper p-5 shadow-paper transition-transform duration-200 hover:-translate-y-0.5"
                  href={`/oportunidades/${item.slug}`}
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-bold group-hover:text-action">
                      {!item.read_at && (
                        <span
                          className="size-2 shrink-0 rounded-full bg-action"
                          aria-label="Nueva"
                        />
                      )}
                      {item.title}
                    </span>
                    <span className="mt-0.5 block font-meta text-[13px] text-muted">
                      Alerta: {item.label}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-action"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className={sectionTitleClass}>
          Tus alertas{" "}
          <span className="font-meta text-base font-normal text-muted">
            {alerts.length}/20
          </span>
        </h2>
        {alerts.length ? (
          <ul className="mt-4 grid gap-3">
            {alerts.map((alert) => (
              <li
                className="flex items-center gap-3 rounded-panel bg-paper p-5 shadow-paper"
                key={alert.id}
              >
                <Bell
                  className="size-[18px] shrink-0 text-muted"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{alert.label}</span>
                  <span className="font-meta text-[13px] text-muted">
                    {alert.frequency === "diaria"
                      ? "Todos los días"
                      : "Una vez por semana"}
                  </span>
                </span>
                <Link
                  className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-action"
                  href={`/organizaciones?${new URLSearchParams(alert.query)}`}
                  aria-label={`Abrir búsqueda ${alert.label}`}
                >
                  <Search className="size-4" aria-hidden="true" />
                </Link>
                <DeleteAlertButton id={alert.id} label={alert.label} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="mt-4" title="No tienes alertas activas.">
            Crea una arriba o desde cualquier búsqueda con “Crear alerta”.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
