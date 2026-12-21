/// <reference types="react/canary" />
import Link from "next/link";
import { ViewTransition } from "react";
import { OpportunityCard, OpportunityCards } from "@/components/opportunity-card";
import { buttonClass } from "@/components/ui/button";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";
import type { HomeData } from "@/lib/home";
import { deadlineGroup, deadlineGroups, sentenceHref, type Sentence } from "@/lib/sentence";
import styles from "./home.module.css";

export function OpportunityResults({
  sentence,
  data: { items, today, page, pages },
}: {
  sentence: Sentence;
  data: HomeData;
}) {
  const from = sentenceHref(sentence, page);
  return (
    <section className={styles.list} aria-label="Oportunidades abiertas">
      <div className={styles.tear} aria-hidden="true">
        <div className="torn-edge" />
      </div>
      {/* The header stays on top: a page link lands below it. */}
      <div className={cx(containerClass, "scroll-mt-24")} id="resultados">
        {items.length ? (
          <div className={styles.groups}>
            {deadlineGroups.map(({ key, title }) => {
              const group = items.filter((item) => deadlineGroup(item.closesAt, today) === key);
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
                          href={`/oportunidades/${item.slug}?from=${encodeURIComponent(from)}`}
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
          <p className={styles.none}>
            {from === "/" ? "Todavía no hay oportunidades abiertas." : "No hay oportunidades con esos filtros."}
            {from !== "/" && <> <Link className="font-bold underline" href="/">Borrar filtros</Link></>}
          </p>
        )}
        {pages > 1 && (
          <nav className="mt-12 flex flex-wrap items-center gap-3" aria-label="Páginas de oportunidades">
            {page > 1 && (
              <Link className={buttonClass({ variant: "secondary", size: "sm" })}
                href={`${sentenceHref(sentence, page - 1)}#resultados`}>Anterior</Link>
            )}
            <span>Página {page} de {pages}</span>
            {page < pages && (
              <Link className={buttonClass({ variant: "secondary", size: "sm" })}
                href={`${sentenceHref(sentence, page + 1)}#resultados`}>Siguiente</Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
