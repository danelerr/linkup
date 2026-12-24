import { Banknote, Laptop, MapPin, UsersRound } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CalendarLeaf } from "@/components/calendar-leaf";
import { Sticker } from "@/components/stickers";
import type { Opportunity } from "@/lib/catalog-types";
import { cx } from "@/lib/cx";
import { dateParts, daysBetween, formatLongDate, timeLeftText } from "@/lib/dates";
import { kindOf } from "@/lib/kinds";
import { ageText, costText } from "@/lib/sentence";
import styles from "./opportunity-card.module.css";

export type CardOpportunity = Pick<
  Opportunity,
  | "slug"
  | "title"
  | "summary"
  | "type"
  | "modality"
  | "location"
  | "closesAt"
  | "ageMin"
  | "ageMax"
  | "compensation"
  | "compensationType"
  | "isDemo"
>;

/** Keeps "2027–2028" on one line. */
export function keepYears(title: string) {
  return title.replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2");
}

const tilts = [-0.9, 0.7, -0.4, 0.9, -0.7, 0.4];

/**
 * Card grid. When the cards do not fill the last row, the first one, which
 * is the one that closes soonest, takes the room that is left.
 */
export function OpportunityCards({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.board, className)}>
      <div className={styles.cards}>{children}</div>
    </div>
  );
}

/** Where, for whom and what it gives, each with its mark. */
export function OpportunityFacts({
  opportunity,
  className,
}: {
  opportunity: Pick<
    Opportunity,
    "modality" | "location" | "ageMin" | "ageMax" | "compensation" | "compensationType"
  >;
  className?: string;
}) {
  const remote = opportunity.modality === "Remoto";
  const facts = [
    {
      icon: remote ? Laptop : MapPin,
      text: remote ? "En línea" : opportunity.location,
    },
    { icon: UsersRound, text: ageText(opportunity) },
    { icon: Banknote, text: costText(opportunity) },
  ].filter((fact) => fact.text);
  if (!facts.length) return null;
  return (
    <span className={cx(styles.facts, className)}>
      {facts.map(({ icon: Icon, text }) => (
        <span className={styles.fact} key={text}>
          <Icon aria-hidden="true" strokeWidth={2.2} />
          {text}
        </span>
      ))}
    </span>
  );
}

/**
 * One opportunity as a card (docs/marca.md): paper in the color of its kind,
 * the day it closes on a calendar leaf, its sticker, who offers it and the
 * facts that decide whether to open it. `organization` is left out where the
 * page already names it.
 */
export function OpportunityCard({
  opportunity,
  organization,
  href,
  today,
  index = 0,
}: {
  opportunity: CardOpportunity;
  organization?: string;
  href: string;
  today: string;
  /** Position in its list, used to choose the tilt. */
  index?: number;
}) {
  const kind = kindOf(opportunity.type);
  const { closesAt } = opportunity;
  const days = closesAt ? daysBetween(today, closesAt) : null;
  const soon = days !== null && days >= 0 && days <= 7;
  return (
    <div className={styles.cell}>
      <Link
        href={href}
        className={styles.card}
        style={
          {
            "--tint": `var(--color-${kind.key}-tint)`,
            "--ink": `var(--color-${kind.key})`,
            "--tilt": `${tilts[index % tilts.length]}deg`,
            "--leaf-r": index % 2 ? "2.5deg" : "-3.5deg",
          } as CSSProperties
        }
      >
        <span className={styles.top}>
          <CalendarLeaf closesAt={closesAt} today={today} kind={kind.key} className={styles.leaf} />
          <span className={styles.when}>
            {closesAt ? (
              <>
                <b className={cx(soon && styles.soon)}>{timeLeftText(closesAt, today)}</b>
                <span aria-hidden="true">
                  {days! < 0 ? "el " : "Cierra el "}
                  {dateParts(closesAt).weekday}
                </span>
                <span className="sr-only">
                  {days! < 0 ? "Cerró" : "Cierra"} el {formatLongDate(closesAt)}
                </span>
              </>
            ) : (
              <>
                <b>Sin fecha de cierre</b>
                <span>Postula cuando quieras</span>
              </>
            )}
          </span>
        </span>
        <Sticker kind={kind.key} className={styles.sticker} />
        <span className={styles.body}>
          <span className={styles.title}>{keepYears(opportunity.title)}</span>
          <span className={styles.who}>
            <b>{kind.article[0].toUpperCase() + kind.article.slice(1)}</b>
            {organization && ` de ${organization}`}
            {opportunity.isDemo && " (ejemplo, no es real)"}
          </span>
          <span className={styles.summary}>{opportunity.summary}</span>
        </span>
        <OpportunityFacts opportunity={opportunity} />
      </Link>
    </div>
  );
}

export const cardStyles = styles;
