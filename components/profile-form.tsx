"use client";

import { clientRequest } from "@/lib/client-request";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import {
  Check,
  checkClass,
  controlClass,
  Field,
  FormError,
  FormSuccess,
  textareaClass,
} from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import type { TalentProfile } from "@/lib/user-data";

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-5 border-t border-line pt-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-body">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function ProfileForm({
  initialProfile,
  returnTo,
}: {
  initialProfile: TalentProfile;
  returnTo?: string;
}) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [skillsText, setSkillsText] = useState(
    initialProfile.skills.join(", "),
  );
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("saving");
    setMessage("");
    const skills = skillsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const response = await clientRequest("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...profile, skills }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      profile?: TalentProfile;
    };
    if (!response.ok) {
      setState("error");
      setMessage(payload.error ?? "No pudimos guardar el perfil.");
      return;
    }
    if (!payload.profile) {
      setState("error");
      setMessage("No pudimos leer el perfil guardado.");
      return;
    }
    setProfile(payload.profile);
    setSkillsText(payload.profile.skills.join(", "));
    setState("saved");
    setMessage("Perfil guardado.");
    if (returnTo) router.push(returnTo);
  }

  return (
    <form className="grid gap-8" onSubmit={submit}>
      <FormSection
        title="Lo que buscas"
        description="La organización lo ve cuando postulas."
      >
        <Field className="sm:col-span-2" label="Rol u objetivo principal">
          <input
            className={controlClass}
            value={profile.objective}
            onChange={(event) =>
              setProfile({ ...profile, objective: event.target.value })
            }
            placeholder="Ej. Primera experiencia en producto"
            maxLength={100}
          />
        </Field>
        <Field label="Ciudad">
          <input
            className={controlClass}
            value={profile.city}
            onChange={(event) =>
              setProfile({ ...profile, city: event.target.value })
            }
            placeholder="Santa Cruz"
            autoComplete="address-level2"
            maxLength={80}
          />
        </Field>
        <Field label="País">
          <input
            className={controlClass}
            value={profile.country}
            onChange={(event) =>
              setProfile({ ...profile, country: event.target.value })
            }
            placeholder="Tu país"
            autoComplete="country-name"
            maxLength={80}
          />
        </Field>
        <Field label="Modalidad preferida">
          <Select
            value={profile.modality}
            onChange={(modality) => setProfile({ ...profile, modality })}
            options={["Remoto", "Híbrido", "Presencial", "Flexible"].map(
              (value) => ({ value, label: value }),
            )}
          />
        </Field>
        <Field label="Disponibilidad">
          <input
            className={controlClass}
            value={profile.availability}
            onChange={(event) =>
              setProfile({ ...profile, availability: event.target.value })
            }
            placeholder="Ej. 20 horas por semana"
            maxLength={100}
          />
        </Field>
        <Field
          className="sm:col-span-2"
          label="Habilidades o áreas"
          hint="Sepáralas con comas. Empieza con las que puedas explicar o demostrar."
        >
          <input
            className={controlClass}
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
            placeholder="React, investigación, operaciones"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Tu experiencia"
        description="No exigimos años de experiencia. Un proyecto concreto también cuenta."
      >
        <Field className="sm:col-span-2" label="Presentación breve" optional>
          <textarea
            className={textareaClass}
            value={profile.bio}
            onChange={(event) =>
              setProfile({ ...profile, bio: event.target.value })
            }
            placeholder="Qué te interesa, qué hiciste y qué quieres aprender…"
            maxLength={800}
          />
        </Field>
        <Field
          className="sm:col-span-2"
          label="Proyecto, portafolio o perfil público"
          optional
        >
          <input
            className={controlClass}
            type="url"
            value={profile.portfolioUrl}
            onChange={(event) =>
              setProfile({ ...profile, portfolioUrl: event.target.value })
            }
            placeholder="https://"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Privacidad y consentimiento"
        description="Nadie ve tu perfil hasta que postulas."
      >
        <Check
          className="sm:col-span-2"
          input={
            <input
              className={checkClass}
              type="checkbox"
              checked={profile.isAdult}
              onChange={(event) =>
                setProfile({ ...profile, isAdult: event.target.checked })
              }
            />
          }
        >
          Tengo 18 años o más y acepto que, cuando postule dentro de LinkUp, la
          organización reciba una copia de estos datos.
          <span className="mt-1 block text-[13px] leading-5 text-muted">
            ¿Tienes menos de 18? Déjala sin marcar. Puedes usar todo lo demás y
            postular en el sitio oficial de cada organización.
          </span>
        </Check>
        <Field className="sm:col-span-2" label="Visibilidad">
          <Select
            value={profile.privacy}
            onChange={(privacy) => setProfile({ ...profile, privacy })}
            options={[
              { value: "private", label: "Privado: solo yo" },
              {
                value: "applications",
                label: "Compartir únicamente al postular",
              },
            ]}
          />
        </Field>
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-4 grid gap-3 border-t border-line bg-canvas/95 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        {state === "error" && <FormError>{message}</FormError>}
        {state === "saved" && <FormSuccess>{message}</FormSuccess>}
        <button
          className={buttonClass({ className: "sm:justify-self-end" })}
          type="submit"
          disabled={state === "saving"}
        >
          {state === "saving" && (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          )}
          {state === "saving"
            ? "Guardando…"
            : returnTo
              ? "Guardar y continuar"
              : "Guardar perfil"}
        </button>
      </div>
    </form>
  );
}
