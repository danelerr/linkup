"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition, type CSSProperties } from "react";
import { HandNote } from "@/components/hand-note";
import { Sticker } from "@/components/stickers";
import { containerClass } from "@/components/ui/layout";
import { Select, type SelectOption } from "@/components/ui/select";
import { opportunityTypes, type OpportunityType } from "@/lib/catalog-types";
import { cx } from "@/lib/cx";
import { daysBetween } from "@/lib/dates";
import { kinds } from "@/lib/kinds";
import {
  sentenceAges,
  sentenceCities,
  sentenceHref,
  type HomeView,
  type Sentence,
} from "@/lib/sentence";
import styles from "./home.module.css";

const deck = [
  { type: "Pasantía", x: 16, y: 9, rotation: -8 },
  { type: "Intercambio", x: 13, y: 36, rotation: -12 },
  { type: "Curso", x: 7, y: 66, rotation: 6 },
  { type: "Liderazgo", x: 45, y: 52, rotation: 7 },
  { type: "Beca", x: 76, y: 41, rotation: 9 },
  { type: "Voluntariado", x: 33, y: 87, rotation: -7 },
  { type: "Concurso", x: 84, y: 77, rotation: -9 },
  { type: "Empleo", x: 77, y: 10, rotation: 5 },
] satisfies { type: OpportunityType; x: number; y: number; rotation: number }[];

// The first option of each list leaves that blank of the sentence open.
const ages: SelectOption[] = [
  { value: "", label: "Prefiero no decir" },
  ...sentenceAges.map((age) => ({ value: String(age), label: String(age) })),
];
const cities: SelectOption[] = [
  { value: "", label: "No importa" },
  ...sentenceCities.map((city) => ({ value: city, label: city })),
];
const types: SelectOption[] = [
  { value: "", label: "lo que sea" },
  ...opportunityTypes.map((type) => ({ value: type, label: kinds[type].sought })),
];

/** What the search found, said in a sentence under the one that asks. */
function Answer({
  sentence,
  total,
  nearest,
  today,
}: {
  sentence: Sentence;
  total: number;
  nearest?: string;
  today: string;
}) {
  const filtered = sentenceHref(sentence) !== "/";
  const days = nearest ? daysBetween(today, nearest) : null;
  const when = days !== null && (
    <span className={days <= 7 ? styles.soon : undefined}>
      cierra {days === 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`}
    </span>
  );
  if (!filtered)
    return (
      <>
        LinkUp reúne becas, cursos, pasantías, voluntariados y más.{" "}
        {total ? (
          <>
            Hay <strong>{total === 1 ? "una abierta" : `${total} abiertas`}</strong>
            {when && <>; la más próxima {when}</>}.
          </>
        ) : (
          "Todavía no hay ninguna abierta."
        )}
      </>
    );
  if (total)
    return (
      <>
        Encontramos <strong>{total === 1 ? "una" : total}</strong> para ti.
        {when && <> {total === 1 ? "Esta" : "La más próxima"} {when}.</>}
      </>
    );
  return (
    <>
      Por ahora no hay nada así.{" "}
      {sentence.tipo ? (
        // An alert keeps the kind of opportunity, not the age or the city.
        <Link href={`/para-ti/alertas?tipo=${encodeURIComponent(sentence.tipo)}`}>
          Crear una alerta de {kinds[sentence.tipo].plural.toLowerCase()}
        </Link>
      ) : (
        "Prueba con otra edad u otra ciudad."
      )}
    </>
  );
}

export function SentenceHome({
  initial,
  view,
  total,
  nearest,
  today,
}: {
  initial: Sentence;
  /** Kept while the sentence changes, so the calendar stays a calendar. */
  view: HomeView;
  total: number;
  /** Earliest closing date among everything the sentence found. */
  nearest?: string;
  today: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sentence, updateSentence] = useOptimistic(
    initial,
    (current, change: Partial<Sentence>) => ({ ...current, ...change }),
  );

  function update(change: Partial<Sentence>) {
    startTransition(() => {
      updateSentence(change);
      // The type lets only a new search animate the cards
      // (components/home/opportunity-results.tsx).
      router.push(sentenceHref({ ...sentence, ...change }, 1, view), {
        scroll: false,
        transitionTypes: ["busqueda"],
      });
    });
  }

  return (
    <section className={cx(styles.hero, "grain")} aria-labelledby="opportunities-title">
      <div className={cx(containerClass, styles.heroInner)}>
        <div className={styles.ask}>
          <h1 className={cx("hand", styles.label)} id="opportunities-title">
            Oportunidades para jóvenes en Bolivia
          </h1>
          <div className={styles.sentence}>
            <div className={styles.line}>
              Tengo{" "}
              <Select
                variant="sticker"
                className={styles.slot}
                aria-label="Edad"
                value={sentence.edad === null ? "" : String(sentence.edad)}
                placeholder="¿cuántos?"
                options={ages}
                onChange={(value) => update({ edad: value ? Number(value) : null })}
              />{" "}
              años,
            </div>{" "}
            <div className={styles.line}>
              vivo en{" "}
              <Select
                variant="sticker"
                className={styles.slot}
                aria-label="Ciudad"
                value={sentence.ciudad}
                placeholder="¿dónde?"
                options={cities}
                onChange={(value) => update({ ciudad: value })}
              />
            </div>{" "}
            <div className={styles.line}>
              y busco{" "}
              <Select
                variant="sticker"
                className={styles.slot}
                aria-label="Qué buscas"
                value={sentence.tipo}
                placeholder="lo que sea"
                options={types}
                onChange={(value) => update({ tipo: value as OpportunityType | "" })}
              />
              .
            </div>
          </div>
          <p className={styles.answer} role="status">
            {pending ? (
              "Buscando…"
            ) : (
              <Answer sentence={initial} total={total} nearest={nearest} today={today} />
            )}
          </p>
        </div>
      </div>
      <div
        className={cx(styles.deck, !total && !pending && styles.deckEmpty)}
        role="group"
        aria-label="Filtrar por tipo de oportunidad"
      >
        <svg className={styles.u} viewBox="400 240 330 500" aria-hidden="true">
          <path
            className={styles.stroke}
            pathLength={1}
            d="M444 400V565a93 93 0 0 0 186 0V333"
          />
          <path className={styles.tip} d="M630 252l72 86H558z" />
        </svg>
        {deck.map(({ type, x, y, rotation }, index) => {
          const label = kinds[type].plural;
          const selected = sentence.tipo === type;
          return (
            <button
              key={type}
              type="button"
              className={styles.st}
              aria-pressed={selected}
              aria-label={label}
              data-label={label}
              style={
                {
                  "--x": `${x}%`,
                  "--y": `${y}%`,
                  "--r": `${rotation}deg`,
                  "--i": index,
                } as CSSProperties
              }
              onClick={() => update({ tipo: selected ? "" : type })}
            >
              <Sticker kind={kinds[type].key} />
            </button>
          );
        })}
      </div>
      <HandNote arrow="up" className={styles.deckNote}>
        o toca un sticker
      </HandNote>
    </section>
  );
}
