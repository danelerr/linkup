"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, X } from "lucide-react";
import { clientRequest } from "@/lib/client-request";
import { opportunityTypes, type OpportunityType } from "@/lib/catalog-types";
import {
  StartupPicker,
  type StartupChoice,
  type StartupOption,
} from "@/components/startup-picker";
import { Sticker } from "@/components/stickers";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import {
  Check,
  checkClass,
  controlClass,
  Field,
  FormError,
  textareaClass,
} from "@/components/ui/field";
import { cx } from "@/lib/cx";
import { kinds } from "@/lib/kinds";

export type SubmissionMode = "opportunity" | "startup" | "claim" | "correction";

const titleExamples: Record<OpportunityType, string> = {
  Beca: "Ej. Beca para estudiar programación",
  Curso: "Ej. Taller de oratoria para jóvenes",
  Intercambio: "Ej. Semestre de intercambio en ingeniería",
  Voluntariado: "Ej. Voluntariado en ferias de ciencia",
  Liderazgo: "Ej. Programa de liderazgo juvenil 2027",
  Concurso: "Ej. Hackatón de movilidad urbana",
  Pasantía: "Ej. Pasantía en marketing",
  Empleo: "Ej. Desarrollador/a frontend",
};

export function SubmissionForm({
  accountEmail,
  mode,
  organizations,
  initialSlug,
}: {
  accountEmail: string;
  mode: SubmissionMode;
  /** Published startups, for the picker. */
  organizations: StartupOption[];
  initialSlug?: string;
}) {
  const initial = organizations.find((item) => item.slug === initialSlug);
  const [startup, setStartup] = useState<StartupChoice | null>(
    initial ? { kind: "existing", ...initial } : null,
  );
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<OpportunityType | "">("");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [represents, setRepresents] = useState(false);
  const [roleUrl, setRoleUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");

  const isNew = startup?.kind === "new";
  const startupName = startup?.name ?? "";
  // Adding a startup that is already listed has nothing to send.
  const alreadyListed = mode === "startup" && startup?.kind === "existing";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!startup) {
      setState("error");
      setMessage("Elige la organización.");
      return;
    }
    setState("sending");
    setMessage("");
    const response = await clientRequest("/api/submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: mode,
        organizationSlug: startup.kind === "existing" ? startup.slug : "",
        organizationName: isNew ? startup.name : "",
        websiteUrl: isNew ? website : "",
        startupDescription: isNew ? description : "",
        opportunityType: mode === "opportunity" ? type : "",
        opportunityTitle: mode === "opportunity" ? title : "",
        sourceUrl: mode === "opportunity" || mode === "correction" ? link : "",
        represents: mode === "claim" ? false : represents,
        roleUrl: mode === "claim" || represents ? roleUrl : "",
        notes,
        company: "",
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      id?: string;
    };
    if (!response.ok || !payload.id) {
      setState("error");
      setMessage(payload.error ?? "No pudimos enviar la información.");
      return;
    }
    setReference(payload.id.slice(0, 8).toUpperCase());
    setState("success");
  }

  if (state === "success")
    return (
      <div className="rounded-panel bg-success-soft p-6 sm:p-8" role="status">
        <CheckCircle2 className="size-7 text-success" aria-hidden="true" />
        <p className="mt-4 font-meta text-[13px] text-success">
          Recibido con la referencia {reference}
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em]">
          {mode === "claim" || mode === "correction"
            ? "Gracias. Lo revisamos y te respondemos."
            : "Gracias. La revisamos antes de publicarla."}
        </h2>
        <p className="mt-2 text-[15px] leading-6 text-body">
          {(represents || mode === "claim") &&
            `Cuando lo aprobemos, verás el panel de ${startupName} en Para ti. `}
          Si necesitamos confirmar algo, te escribiremos a {accountEmail}.
        </p>
        <button
          className={buttonClass({ variant: "secondary", className: "mt-6" })}
          type="button"
          onClick={() => window.location.reload()}
        >
          Enviar otra
        </button>
      </div>
    );

  return (
    <form className="grid gap-10" onSubmit={submit}>
      <Section
        title={
          mode === "opportunity"
            ? "¿Qué organización la publica?"
            : mode === "correction"
              ? "¿Sobre qué organización?"
              : "Organización"
        }
      >
        {startup ? (
          <ChosenStartup
            choice={startup}
            onClear={() => {
              setStartup(null);
              setRepresents(false);
            }}
          />
        ) : (
          <StartupPicker
            organizations={organizations}
            allowNew={mode === "opportunity" || mode === "startup"}
            onChange={setStartup}
          />
        )}
        {alreadyListed && startup && (
          <div className="rounded-control bg-surface px-4 py-3 text-sm leading-6 text-body">
            <p className="font-semibold text-ink">
              {startup.name} ya está en LinkUp.
            </p>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              <Link
                className={textLinkClass}
                href={`/agregar?startup=${startup.slug}`}
              >
                Publicar una oportunidad suya
              </Link>
              <Link
                className={textLinkClass}
                href={`/agregar?tipo=reclamo&startup=${startup.slug}`}
              >
                ¿La representas? Pide acceso
              </Link>
            </p>
          </div>
        )}
        {isNew && (
          <div className="grid gap-4">
            <Field
              label="Sitio web"
              hint="Lo revisamos para confirmar que la organización existe."
            >
              <input
                className={controlClass}
                type="url"
                required
                placeholder="https://"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </Field>
            <Field label="Qué hace, en una línea">
              <input
                className={controlClass}
                required
                minLength={10}
                maxLength={220}
                placeholder="Ej. Pagos con QR para comercios de barrio"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </Field>
          </div>
        )}
      </Section>

      {mode === "opportunity" && (
        <Section title="La oportunidad">
          <fieldset>
            <legend className="text-sm font-bold text-ink">Tipo</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opportunityTypes.map((item) => (
                <label key={item} className="cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="type"
                    required
                    value={item}
                    checked={type === item}
                    onChange={() => setType(item)}
                  />
                  {/* The same sticker chips as the filters. */}
                  <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-canvas py-1 pr-4 pl-1 text-sm font-bold text-ink transition-[rotate,background-color] duration-200 peer-checked:-rotate-2 peer-checked:bg-sun peer-focus-visible:ring-2 peer-focus-visible:ring-action peer-focus-visible:ring-offset-2 hover:bg-surface peer-checked:hover:bg-sun">
                    <Sticker kind={kinds[item].key} className="size-9" />
                    {kinds[item].name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Título">
            <input
              className={controlClass}
              required
              minLength={3}
              maxLength={160}
              placeholder={type ? titleExamples[type] : titleExamples.Empleo}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field
            label="Enlace a la publicación"
            hint="La página donde está publicada o donde se postula."
          >
            <input
              className={controlClass}
              type="url"
              required
              placeholder="https://"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
          </Field>
        </Section>
      )}

      {mode === "claim" && (
        <Section title="Tu rol">
          <Field
            label="Enlace que muestre tu rol en la organización"
            hint="Tu perfil de LinkedIn o la página del equipo donde apareces."
          >
            <input
              className={controlClass}
              type="url"
              required
              placeholder="https://"
              value={roleUrl}
              onChange={(event) => setRoleUrl(event.target.value)}
            />
          </Field>
        </Section>
      )}

      {mode === "correction" && (
        <Section title="La corrección">
          <Field label="Qué hay que corregir">
            <textarea
              className={textareaClass}
              required
              minLength={10}
              maxLength={1200}
              placeholder="Ej. La vacante de diseño ya cerró el 10 de octubre."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </Field>
          <Field
            label="Enlace que lo respalde"
            hint="Una página oficial donde se vea el dato correcto."
          >
            <input
              className={controlClass}
              type="url"
              required
              placeholder="https://"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
          </Field>
        </Section>
      )}

      {!alreadyListed && (
        <div className="grid gap-5 border-t border-line pt-6">
          {(mode === "opportunity" || mode === "startup") && (
            <div className="grid gap-4">
              <Check
                input={
                  <input
                    className={checkClass}
                    type="checkbox"
                    checked={represents}
                    onChange={(event) => setRepresents(event.target.checked)}
                  />
                }
              >
                <span className="font-semibold text-ink">
                  Represento a {startupName || "esta organización"}
                </span>
                <span className="mt-0.5 block text-[13px] leading-5 text-muted">
                  Al aprobarlo, te damos su panel para publicar oportunidades,
                  sumar a tu equipo y ver postulaciones.
                </span>
              </Check>
              {represents && (
                <Field
                  label="Enlace que muestre tu rol en la organización"
                  hint="Tu perfil de LinkedIn o la página del equipo donde apareces."
                >
                  <input
                    className={controlClass}
                    type="url"
                    required
                    placeholder="https://"
                    value={roleUrl}
                    onChange={(event) => setRoleUrl(event.target.value)}
                  />
                </Field>
              )}
            </div>
          )}
          {mode !== "correction" &&
            (showNotes ? (
              <Field label="Comentario" optional>
                <textarea
                  className={textareaClass}
                  maxLength={1200}
                  placeholder="Algo que debamos saber para revisarla."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Field>
            ) : (
              <button
                type="button"
                className={cx(textLinkClass, "justify-self-start text-sm")}
                onClick={() => setShowNotes(true)}
              >
                Agregar un comentario
              </button>
            ))}
          <p className="text-[13px] leading-5 text-muted">
            Lo envías desde{" "}
            <strong className="font-semibold text-body">{accountEmail}</strong>.
            Una persona lo revisa antes de publicarlo y, si necesitamos
            confirmar algo, te escribimos ahí. Hasta 5 envíos por día.
          </p>
          {state === "error" && <FormError>{message}</FormError>}
          <button
            className={buttonClass({ className: "sm:justify-self-start" })}
            type="submit"
            disabled={state === "sending"}
          >
            {state === "sending" && (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            )}
            {state === "sending" ? "Enviando…" : "Enviar para revisión"}
          </button>
        </div>
      )}
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ChosenStartup({
  choice,
  onClear,
}: {
  choice: StartupChoice;
  onClear: () => void;
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 rounded-control bg-paper py-2 pr-2 pl-4">
      <span className="min-w-0">
        <span className="block truncate font-semibold text-ink">
          {choice.name}
        </span>
        <span className="block text-[13px] text-muted">
          {choice.kind === "new" ? "Organización nueva" : "Ya está en LinkUp"}
        </span>
      </span>
      <button
        type="button"
        className={buttonClass({ variant: "quiet", size: "sm" })}
        onClick={onClear}
      >
        <X className="size-4" aria-hidden="true" />
        Cambiar
      </button>
    </div>
  );
}
