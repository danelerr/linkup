import Link from "next/link";
import { HandNote } from "@/components/hand-note";
import { cardStyles } from "@/components/opportunity-card";
import { Sticker } from "@/components/stickers";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";
import styles from "./home.module.css";

export function PublishBand() {
  return (
    <section className={styles.give} aria-labelledby="publicar">
      <div className={cx(containerClass, styles.giveGrid)}>
        <div>
          <h2 id="publicar" className={styles.giveTitle}>
            ¿Tu organización tiene algo para jóvenes? Que lo encuentren aquí.
          </h2>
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
          <div className={cx(cardStyles.card, "taped", styles.demo)}>
            <Sticker kind="curso" className={cardStyles.sticker} />
            <span className={cardStyles.title}>Taller de robótica para colegios</span>
            <span className={cardStyles.text}>
              Es un curso o taller de tu organización, en tu ciudad.
            </span>
            <span className={cx("stamp", cardStyles.when)}>Cierra cuando tú digas</span>
          </div>
        </div>
      </div>
    </section>
  );
}
