import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Sticker } from "@/components/stickers";
import type { Opportunity } from "@/lib/catalog-types";
import { cx } from "@/lib/cx";
import { closingLabel } from "@/lib/dates";
import { kindOf } from "@/lib/kinds";
import { ageText, deadlineGroup, placeText } from "@/lib/sentence";
import styles from "./opportunity-card.module.css";

export type CardOpportunity = Pick<
  Opportunity,
  | "slug"
  | "title"
  | "type"
  | "modality"
  | "location"
  | "closesAt"
  | "ageMin"
  | "ageMax"
  | "compensationType"
  | "isDemo"
>;

const tilts = [-1.2, 0.8, -0.4, 1.1, -0.9, 0.5];
// Where the tape sits on each cutout, its turn and its color: no two
// neighbours are stuck the same way.
const tapes = [
  { x: "24%", r: "-4deg", color: "rgb(255 210 63 / 0.8)" },
  { x: "52%", r: "2deg", color: "rgb(17 144 157 / 0.4)" },
  { x: "34%", r: "-1.5deg", color: "rgb(255 255 255 / 0.74)" },
  { x: "58%", r: "3.5deg", color: "rgb(255 210 63 / 0.8)" },
  { x: "20%", r: "2.5deg", color: "rgb(17 144 157 / 0.4)" },
  { x: "44%", r: "-3deg", color: "rgb(255 255 255 / 0.74)" },
];

/** Card grid: as many columns as fit, one on phones. */
export function OpportunityCards({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cx(styles.cards, className)}>{children}</div>;
}

/**
 * One opportunity as a card (docs/marca.md): tinted by its kind, with its
 * sticker, who offers it and where, and when it closes. `organization` is
 * left out where the page already names it.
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
  /** Position in its list, used to choose the tilt and tape placement. */
  index?: number;
}) {
  const kind = kindOf(opportunity.type);
  const label = closingLabel(opportunity.closesAt, today);
  const place = placeText(opportunity);
  const facts = [
    ageText(opportunity),
    opportunity.compensationType === "Pagada" ? "Es pagada" : "",
  ].filter(Boolean);
  const tape = tapes[index % tapes.length];
  return (
    <Link
      href={href}
      className={cx(styles.card, "taped")}
      style={
        {
          "--tint": `var(--color-${kind.key}-tint)`,
          "--tilt": `${tilts[index % tilts.length]}deg`,
          "--tape-x": tape.x,
          "--tape-r": tape.r,
          "--tape-color": tape.color,
          "--stamp-r": index % 2 ? "1.5deg" : "-2deg",
        } as CSSProperties
      }
    >
      <Sticker kind={kind.key} className={styles.sticker} />
      <span className={styles.title}>{opportunity.title}</span>
      {opportunity.isDemo && <span className={styles.example}>Ejemplo</span>}
      <span className={styles.text}>
        Es <b style={{ color: `var(--color-${kind.key})` }}>{kind.article}</b>
        {organization && ` de ${organization}`}
        {place && `, ${place}`}.{facts.length > 0 && ` ${facts.join(". ")}.`}
      </span>
      <span
        className={cx(
          "stamp",
          styles.when,
          label?.closed
            ? styles.closed
            : deadlineGroup(opportunity.closesAt, today) === "week" &&
                styles.soon,
        )}
      >
        {label?.text ?? "Sin fecha de cierre"}
      </span>
    </Link>
  );
}

export const cardStyles = styles;
