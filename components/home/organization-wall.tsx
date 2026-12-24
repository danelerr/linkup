import Link from "next/link";
import type { CSSProperties } from "react";
import { Torn } from "@/components/torn";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";
import type { WallOrganization } from "@/lib/home";
import styles from "./home.module.css";

// Sticker colors from the palette; the slug picks one, so an organization
// keeps the same sticker on every visit.
const looks = [
  { bg: "#1b7342", fg: "#ffffff" },
  { bg: "#ad2860", fg: "#ffffff" },
  { bg: "#0f3151", fg: "#bfebe4" },
  { bg: "#11909d", fg: "#ffffff" },
  { bg: "#1d58b5", fg: "#ffffff" },
  { bg: "#5636c0", fg: "#ffd23f" },
  { bg: "#ffffff", fg: "#0f3151" },
];
const tilts = [-4, 6, -2, 5, -7, 3, -5];

function hash(value: string) {
  let sum = 0;
  for (const character of value)
    sum = (sum * 31 + character.charCodeAt(0)) >>> 0;
  return sum;
}

function openText(count: number) {
  if (!count) return "Nada abierto ahora";
  return count === 1 ? "1 abierta" : `${count} abiertas`;
}

/**
 * Who publishes on LinkUp: a sticker with each organization's name, until
 * organizations upload their logos.
 */
export function OrganizationWall({
  organizations,
  more,
}: {
  organizations: WallOrganization[];
  more: number;
}) {
  if (!organizations.length) return null;
  return (
    <section className={cx("grain", styles.who)} aria-labelledby="quienes">
      <Torn color="var(--color-navy)" shift={-60} />
      <div className={containerClass}>
        <h2 id="quienes" className={styles.bigTitle}>
          Quiénes publican aquí
        </h2>
        <div className={styles.wall}>
          {organizations.map((organization) => {
            const seed = hash(organization.slug);
            const look = looks[seed % looks.length];
            const twoWords = organization.name.trim().includes(" ");
            const shape =
              organization.name.length <= 22 && twoWords && seed % 3 === 0
                ? styles.orgCircle
                : organization.name.length > 16 && seed % 2
                  ? styles.orgRect
                  : undefined;
            return (
              <Link
                key={organization.slug}
                href={`/organizaciones/${organization.slug}`}
                className={cx(styles.org, shape)}
                data-open={openText(organization.open)}
                style={
                  {
                    "--bg": look.bg,
                    "--fg": look.fg,
                    "--r": `${tilts[seed % tilts.length]}deg`,
                  } as CSSProperties
                }
              >
                {organization.name}
              </Link>
            );
          })}
          {more > 0 && (
            <Link
              href="/organizaciones"
              className={cx(styles.org, styles.orgMore)}
              style={{ "--r": "2deg" } as CSSProperties}
            >
              {more === 1 ? "y una más" : `y otras ${more}`}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
