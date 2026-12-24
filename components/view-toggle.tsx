import { CalendarDays, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { cx } from "@/lib/cx";
import type { HomeView } from "@/lib/sentence";
import styles from "./view-toggle.module.css";

const views = [
  { key: "tarjetas", label: "Tarjetas", icon: LayoutGrid },
  { key: "calendario", label: "Calendario", icon: CalendarDays },
] as const;

/** The same opportunities as cards or on a calendar; the URL keeps which. */
export function ViewToggle({
  view,
  hrefFor,
  className,
}: {
  view: HomeView;
  hrefFor: (view: HomeView) => string;
  className?: string;
}) {
  return (
    <nav
      className={cx(styles.views, className)}
      aria-label="Cómo ver las oportunidades"
    >
      {views.map(({ key, label, icon: Icon }) => (
        <Link
          key={key}
          href={hrefFor(key)}
          scroll={false}
          aria-current={view === key ? "true" : undefined}
          className={styles.view}
        >
          <Icon className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
