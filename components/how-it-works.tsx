import Link from "next/link";
import type { ReactNode } from "react";
import { Sticker } from "@/components/stickers";
import { Torn } from "@/components/torn";
import { containerClass } from "@/components/ui/layout";
import { statusInfo } from "@/lib/application-status";
import { cx } from "@/lib/cx";
import styles from "./how-it-works.module.css";

// What "Sigue tu camino" keeps, with the words the app uses for it.
const path = ["enviada", "entrevista", "seleccionada"];

/**
 * D-035: LinkUp is the door to what is open for young people, and the place
 * where what they achieve keeps counting. The three steps go up the line of
 * the logo, which ends in its arrow (docs/marca.md).
 */
export function HowItWorks({
  title = "Cómo funciona",
  action,
  edge = "var(--color-canvas)",
  className,
}: {
  title?: string;
  action?: ReactNode;
  /** CSS color of the section above, torn over this one. */
  edge?: string;
  className?: string;
}) {
  return (
    <section
      className={cx("grain", styles.section, className)}
      aria-labelledby="como-funciona"
    >
      <Torn color={edge} shift={-210} />
      <div className={containerClass}>
        <div className={styles.stairs}>
          <svg className={styles.line} viewBox="0 0 1120 600" aria-hidden="true">
            <path
              className={styles.stroke}
              pathLength={1}
              d="M-700 440H275a60 60 0 0 0 60-60 60 60 0 0 1 60-60H650a60 60 0 0 0 60-60 60 60 0 0 1 60-60H1002a60 60 0 0 0 60-60V72"
            />
            <path className={styles.tip} d="M1062 0l46 76h-92z" />
          </svg>
          <header className={styles.intro}>
            <h2 id="como-funciona" className={styles.title}>
              {title}
            </h2>
            <p className={styles.lead}>
              Desde que encuentras una oportunidad hasta que sabes cómo te fue.
            </p>
          </header>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <div className={styles.object} aria-hidden="true">
                <Sticker kind="volun" className={styles.sticker} />
                <Sticker kind="inter" className={styles.sticker} />
                <Sticker kind="beca" className={styles.sticker} />
              </div>
              <h3>Encuentra</h3>
              <p>
                Escribe tu edad, tu ciudad y lo que buscas. Te mostramos lo que
                está abierto, primero lo que cierra antes.
              </p>
            </li>
            <li className={styles.step}>
              <div className={styles.object} aria-hidden="true">
                <Sticker kind="sent" className={styles.sticker} />
              </div>
              <h3>Postula</h3>
              <p>
                En el sitio oficial o dentro de LinkUp. Guarda lo que te
                interesa y pon la fecha en tu calendario.
              </p>
            </li>
            <li className={styles.step}>
              <div className={styles.object} aria-hidden="true">
                <ul className={styles.note}>
                  {path.map((status) => (
                    <li key={status}>
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M4 13c3 2 4 4 5 6 3-6 6-11 11-15" />
                      </svg>
                      {statusInfo(status).label}
                    </li>
                  ))}
                </ul>
              </div>
              <h3>Sigue tu camino</h3>
              <p>
                Anota en Para ti cómo avanza cada postulación, hasta el
                resultado. Así sabes qué te funcionó para la siguiente.
              </p>
            </li>
          </ol>
          {action && <div className={styles.action}>{action}</div>}
        </div>
      </div>
    </section>
  );
}

/** Sun pill for an action on the navy field. */
export function HowItWorksLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-13 items-center rounded-full bg-sun px-7 text-[17px] font-black text-ink transition-transform hover:-rotate-2 motion-reduce:hover:rotate-0"
    >
      {children}
    </Link>
  );
}
