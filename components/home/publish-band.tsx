import { CalendarClock, Laptop, MapPin, UsersRound } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { HandNote } from "@/components/hand-note";
import { cardStyles } from "@/components/opportunity-card";
import { Sticker } from "@/components/stickers";
import { Torn } from "@/components/torn";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";
import styles from "./home.module.css";

export function PublishBand() {
  return (
    <section className={cx("grain", styles.give)} aria-labelledby="publicar">
      <Torn color="var(--color-sun)" shift={-330} />
      <div className={cx(containerClass, styles.giveGrid)}>
        <div>
          <h2 id="publicar" className={styles.giveTitle}>
            ¿Tu organización tiene algo para jóvenes? Que lo encuentren aquí.
          </h2>
          <p className={styles.giveText}>
            Llenas un solo formulario, lo revisamos y lo publicamos. Es gratis.
          </p>
          <Link className={styles.giveButton} href="/agregar">
            Publicar una oportunidad
          </Link>
        </div>
        <div className={styles.preview} aria-hidden="true">
          <HandNote arrow="below" className={styles.previewNote}>
            así se vería la tuya
          </HandNote>
          <svg className={styles.up} viewBox="540 240 180 520">
            <path className={styles.upStem} d="M630 760V320" />
            <path d="M630 252l72 86H558z" />
          </svg>
          <div
            className={cx(cardStyles.card, styles.demo)}
            style={{ "--ink": "var(--color-curso)" } as CSSProperties}
          >
            <span className={cardStyles.top}>
              <CalendarClock className={styles.demoClock} strokeWidth={1.8} />
              <span className={cardStyles.when}>
                <b>Tu fecha de cierre</b>
                <span>siempre a la vista</span>
              </span>
            </span>
            <Sticker kind="curso" className={cardStyles.sticker} />
            <span className={cardStyles.body}>
              <span className={cardStyles.title}>Taller de robótica para colegios</span>
              <span className={cardStyles.who}>
                <b>Un curso o taller</b> de tu organización
              </span>
            </span>
            <span className={cardStyles.facts}>
              <span className={cardStyles.fact}><MapPin strokeWidth={2.2} />Tu ciudad</span>
              <span className={cardStyles.fact}><Laptop strokeWidth={2.2} />o en línea</span>
              <span className={cardStyles.fact}><UsersRound strokeWidth={2.2} />Para qué edad</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
