import type { CSSProperties } from "react";
import { progressSteps, statusInfo } from "@/lib/application-status";
import { cx } from "@/lib/cx";
import styles from "./application-progress.module.css";

const stepWidth = 100;
const stepRise = 40;

/** The climb from the first step to step `to`, flat at every step. */
function climb(to: number, last: number) {
  const y = (index: number) => (last - index) * stepRise;
  let path = `M0 ${y(0)}`;
  for (let index = 0; index < to; index++) {
    const middle = (index + 0.5) * stepWidth;
    path += `C${middle} ${y(index)} ${middle} ${y(index + 1)} ${(index + 1) * stepWidth} ${y(index + 1)}`;
  }
  return path;
}

/**
 * How far an application got, drawn with the line of the logo (D-039): it
 * climbs one step per stage and ends in its arrow. The sun dot is where the
 * process stands today.
 */
export function ApplicationProgress({
  status,
  mode,
  className,
}: {
  status: string;
  mode: string;
  className?: string;
}) {
  const steps = progressSteps(mode);
  const info = statusInfo(status);
  const last = steps.length - 1;
  const reached = Math.max(0, steps.indexOf(status));
  const stopped = status === "no_continua" || status === "retirada";
  return (
    <div
      className={cx(styles.path, stopped && styles.stopped, className)}
      role="img"
      aria-label={
        stopped
          ? `Estado: ${info.label}.`
          : `Estado: ${info.label}. Paso ${reached + 1} de ${steps.length}.`
      }
    >
      <div className={styles.area}>
        <svg
          className={styles.line}
          viewBox={`0 0 ${last * stepWidth} ${last * stepRise}`}
          preserveAspectRatio="none"
          fill="none"
        >
          <path className={styles.ahead} d={climb(last, last)} />
          {!stopped && reached > 0 && (
            <path className={styles.done} d={climb(reached, last)} />
          )}
        </svg>
        <svg
          className={cx(styles.arrow, !stopped && reached === last && styles.arrived)}
          viewBox="0 0 48 62"
          fill="none"
        >
          <path d="M0 58h10a16 16 0 0 0 16-16V20" />
          <path className={styles.tip} d="M26 0l18 24H8z" />
        </svg>
        {steps.map((step, index) => (
          <span
            key={step}
            className={cx(
              styles.step,
              !stopped && index < reached && styles.passed,
              !stopped && index === reached && styles.current,
            )}
            style={
              {
                left: `${(index / last) * 100}%`,
                top: `${(1 - index / last) * 100}%`,
              } as CSSProperties
            }
          >
            <span className={styles.dot} />
            <span className={styles.label}>{statusInfo(step).label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
