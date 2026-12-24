import Link from "next/link";
import type { CSSProperties } from "react";
import { Sticker } from "@/components/stickers";
import { cx } from "@/lib/cx";
import { calendarMonth, dateParts, formatLongDate, timeLeftText } from "@/lib/dates";
import { kindOf } from "@/lib/kinds";
import type { SentenceItem } from "@/lib/sentence";
import styles from "./closing-calendar.module.css";

type CalendarItem = Pick<SentenceItem, "slug" | "title" | "type" | "organization"> & {
  closesAt: string;
};

const weekdays = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];

/**
 * The closing dates on the pages of a wall calendar (D-039): each opportunity
 * is its sticker stuck on the day it closes, days gone by are crossed out and
 * today is circled. The grid is the picture; the list beside each month says
 * the same in words and is what the keyboard and screen readers use.
 */
export function ClosingCalendar({
  items,
  today,
  hrefFor,
  className,
}: {
  items: CalendarItem[];
  today: string;
  hrefFor: (slug: string) => string;
  className?: string;
}) {
  const months = [...new Set(items.map((item) => item.closesAt.slice(0, 7)))].sort();
  return (
    <div className={cx(styles.board, className)}>
      <div className={styles.months}>
        {months.map((key) => {
          const month = calendarMonth(key);
          const closing = items.filter((item) => item.closesAt.startsWith(key));
          return (
            <section key={key} className={styles.month} aria-labelledby={`mes-${key}`}>
              <div className={styles.sheet}>
                <span className={styles.rings} aria-hidden="true" />
                <h3 className={styles.name} id={`mes-${key}`}>
                  {month.name} <span>{month.year}</span>
                </h3>
                <div className={styles.grid} aria-hidden="true">
                  {weekdays.map((day) => (
                    <span className={styles.weekday} key={day}>
                      {day}
                    </span>
                  ))}
                  {month.weeks.flat().map((date, index) => {
                    if (!date) return <span key={`vacio-${index}`} />;
                    const due = closing.filter((item) => item.closesAt === date);
                    return (
                      <span
                        key={date}
                        className={cx(
                          styles.day,
                          date < today && styles.past,
                          date === today && styles.today,
                          due.length > 0 && styles.due,
                        )}
                        style={{ "--n": Math.min(due.length, 3) } as CSSProperties}
                      >
                        <span className={styles.number}>{Number(date.slice(8))}</span>
                        {date === today && (
                          <svg viewBox="0 0 60 44" className={styles.circle} fill="none">
                            <path d="M33 5C18 2 5 9 4 22c-1 12 12 19 27 18 15 0 26-8 25-20C55 9 43 3 26 6" />
                          </svg>
                        )}
                        {due.length > 0 && (
                          <span className={styles.stickers}>
                            {due.slice(0, 3).map((item) => (
                              <Link
                                key={item.slug}
                                href={hrefFor(item.slug)}
                                className={styles.sticker}
                                tabIndex={-1}
                                data-label={item.title}
                              >
                                <Sticker kind={kindOf(item.type).key} />
                              </Link>
                            ))}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
              <ul className={styles.list}>
                {closing.map((item) => {
                  const kind = kindOf(item.type);
                  return (
                    <li key={item.slug}>
                      <Link
                        href={hrefFor(item.slug)}
                        className={styles.entry}
                        style={
                          {
                            "--tint": `var(--color-${kind.key}-tint)`,
                            "--ink": `var(--color-${kind.key})`,
                          } as CSSProperties
                        }
                      >
                        <span className={styles.entryDay} aria-hidden="true">
                          <b>{Number(item.closesAt.slice(8))}</b>
                          {dateParts(item.closesAt).weekday.slice(0, 3)}
                        </span>
                        <span className={styles.entryText}>
                          <span className={styles.entryTitle}>{item.title}</span>
                          <span className={styles.entryWho}>
                            <span className={styles.kind}>{kind.name}</span>,{" "}
                            {timeLeftText(item.closesAt, today).toLowerCase()}
                          </span>
                          <span className="sr-only">
                            . Cierra el {formatLongDate(item.closesAt)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
