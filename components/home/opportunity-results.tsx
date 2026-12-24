/// <reference types="react/canary" />
import Link from "next/link";
import { ViewTransition } from "react";
import { ClosingCalendar } from "@/components/closing-calendar";
import { OpportunityCard, OpportunityCards } from "@/components/opportunity-card";
import { Torn } from "@/components/torn";
import { buttonClass } from "@/components/ui/button";
import { containerClass, EmptyState } from "@/components/ui/layout";
import { ViewToggle } from "@/components/view-toggle";
import { cx } from "@/lib/cx";
import type { HomeData } from "@/lib/home";
import {
  deadlineGroup,
  deadlineGroups,
  sentenceHref,
  type HomeView,
  type Sentence,
  type SentenceItem,
} from "@/lib/sentence";
import styles from "./home.module.css";

const dated = (item: SentenceItem): item is SentenceItem & { closesAt: string } =>
  Boolean(item.closesAt);

export function OpportunityResults({
  sentence,
  view,
  data: { items, today, page, pages },
}: {
  sentence: Sentence;
  view: HomeView;
  data: HomeData;
}) {
  const from = sentenceHref(sentence, page, view);
  const hrefFor = (slug: string) =>
    `/oportunidades/${slug}?from=${encodeURIComponent(from)}`;
  const calendar = view === "calendario" ? items.filter(dated) : [];
  // The calendar takes what has a date; the rest stays in cards below it.
  const cards = view === "calendario" ? items.filter((item) => !item.closesAt) : items;
  const filtered = sentenceHref(sentence) !== "/";

  return (
    <section className={styles.list} aria-label="Oportunidades abiertas">
      <Torn color="var(--color-mint)" />
      {/* The header stays on top: a page link lands below it. */}
      <div className={cx(containerClass, "relative scroll-mt-24")} id="resultados">
        {items.length > 0 && (
          <ViewToggle
            view={view}
            hrefFor={(key) => sentenceHref(sentence, 1, key)}
            className={styles.views}
          />
        )}
        {items.length ? (
          <div className={styles.groups}>
            {calendar.length > 0 && (
              <div>
                <h2 className={styles.groupTitle}>Qué cierra cada día</h2>
                <ClosingCalendar items={calendar} today={today} hrefFor={hrefFor} />
              </div>
            )}
            {deadlineGroups.map(({ key, title }) => {
              const group = cards.filter((item) => deadlineGroup(item.closesAt, today) === key);
              if (!group.length) return null;
              return (
                <div key={key}>
                  <h2 className={styles.groupTitle}>
                    <span className={key === "week" ? "highlighted" : undefined}>{title}</span>
                  </h2>
                  <OpportunityCards>
                    {group.map((item, index) => (
                      // When the sentence changes, the browser moves each card
                      // that stays to its new place and fades the rest.
                      // Opening a card, paging or going Back does not animate.
                      <ViewTransition
                        key={item.slug}
                        default={{ busqueda: "auto", default: "none" }}
                      >
                        <OpportunityCard
                          opportunity={item}
                          organization={item.organization}
                          href={hrefFor(item.slug)}
                          index={index}
                          today={today}
                        />
                      </ViewTransition>
                    ))}
                  </OpportunityCards>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={filtered ? "No hay nada abierto con esos datos" : "Todavía no hay oportunidades abiertas"}
            actions={
              filtered && (
                <Link className={buttonClass()} href={sentenceHref({ edad: null, ciudad: "", tipo: "" }, 1, view)}>
                  Ver todas
                </Link>
              )
            }
          >
            {filtered && "Cambia la edad, la ciudad o lo que buscas en la frase de arriba."}
          </EmptyState>
        )}
        {pages > 1 && (
          <nav className="mt-12 flex flex-wrap items-center gap-3" aria-label="Páginas de oportunidades">
            {page > 1 && (
              <Link className={buttonClass({ variant: "secondary", size: "sm" })}
                href={`${sentenceHref(sentence, page - 1, view)}#resultados`}>Anterior</Link>
            )}
            <span>Página {page} de {pages}</span>
            {page < pages && (
              <Link className={buttonClass({ variant: "secondary", size: "sm" })}
                href={`${sentenceHref(sentence, page + 1, view)}#resultados`}>Siguiente</Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
