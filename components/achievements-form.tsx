"use client";

import { LoaderCircle, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TrajectoryList } from "@/components/trajectory-list";
import { buttonClass } from "@/components/ui/button";
import { controlClass, Field, FormError } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { achievementTypes, type TrajectoryItem } from "@/lib/achievement-types";
import { clientRequest } from "@/lib/client-request";
import { kindOf } from "@/lib/kinds";

const typeOptions = achievementTypes.map((value) => ({
  value,
  label: value === "Proyecto" ? "Proyecto propio" : kindOf(value).name,
}));

/** The person's record: LinkUp adds what they reach, they add the rest. */
export function AchievementsForm({
  items,
  year,
}: {
  items: TrajectoryItem[];
  /** The current year, from the server. */
  year: number;
}) {
  const router = useRouter();
  const blank = { title: "", type: "Proyecto", place: "", year: String(year), url: "" };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function send(method: "POST" | "DELETE", body: unknown, key: string) {
    setBusy(key);
    setError("");
    const response = await clientRequest("/api/achievements", {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    setBusy("");
    if (!response.ok) setError(payload.error ?? "No pudimos guardar el cambio.");
    else router.refresh();
    return response.ok;
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await send("POST", { ...draft, year: Number(draft.year) }, "add")) {
      setDraft(blank);
      setOpen(false);
    }
  }

  return (
    <section
      className="scroll-mt-28 rounded-panel bg-paper p-5 shadow-paper sm:p-7"
      id="logros"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-[-0.02em]">Lo que lograste</h2>
        {!open && (
          <button
            className={buttonClass({ variant: "secondary", size: "sm" })}
            type="button"
            onClick={() => setOpen(true)}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agregar
          </button>
        )}
      </div>
      <p className="mt-1 max-w-[60ch] text-[15px] leading-6 text-body">
        {items.length
          ? "Lo que consigues con LinkUp aparece aquí solo. Lo demás lo agregas tú."
          : "Un proyecto del colegio, un voluntariado o un concurso también cuentan. Lo que consigas con LinkUp aparecerá aquí solo."}
      </p>

      {open && (
        <form
          className="mt-5 grid gap-4 rounded-control bg-canvas p-4 sm:grid-cols-2 sm:p-5"
          onSubmit={add}
        >
          <Field className="sm:col-span-2" label="¿Qué hiciste?">
            <input
              className={controlClass}
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="Ej. Segundo lugar en la feria de ciencias"
              minLength={3}
              maxLength={120}
              required
            />
          </Field>
          <Field label="Tipo">
            <Select
              value={draft.type}
              onChange={(type) => setDraft({ ...draft, type })}
              options={typeOptions}
            />
          </Field>
          <Field label="Año">
            <input
              className={controlClass}
              type="number"
              inputMode="numeric"
              min={1990}
              max={year}
              value={draft.year}
              onChange={(event) => setDraft({ ...draft, year: event.target.value })}
              required
            />
          </Field>
          <Field label="Dónde o con quién" optional>
            <input
              className={controlClass}
              value={draft.place}
              onChange={(event) => setDraft({ ...draft, place: event.target.value })}
              placeholder="Ej. Tu colegio o una fundación"
              maxLength={100}
            />
          </Field>
          <Field label="Enlace para verlo" optional>
            <input
              className={controlClass}
              type="url"
              value={draft.url}
              onChange={(event) => setDraft({ ...draft, url: event.target.value })}
              placeholder="https://"
            />
          </Field>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              className={buttonClass({ size: "sm" })}
              type="submit"
              disabled={busy === "add"}
            >
              {busy === "add" && (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              )}
              Guardar logro
            </button>
            <button
              className={buttonClass({ variant: "quiet", size: "sm" })}
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-4">
          <FormError>{error}</FormError>
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-5 border-t border-line pt-5">
          <TrajectoryList
            items={items}
            action={(item) =>
              items.some((own) => own.id === item.id && own.manual) && (
                <button
                  className={buttonClass({ variant: "quiet", size: "icon" })}
                  type="button"
                  aria-label={`Quitar ${item.title}`}
                  disabled={busy === item.id}
                  onClick={() => send("DELETE", { id: item.id }, item.id ?? "")}
                >
                  {busy === item.id ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <X className="size-4" aria-hidden="true" />
                  )}
                </button>
              )
            }
          />
        </div>
      )}
    </section>
  );
}
