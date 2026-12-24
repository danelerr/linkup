"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import {
  controlClass,
  Field,
  FormError,
  textareaClass,
} from "@/components/ui/field";
import { clientRequest } from "@/lib/client-request";

/** Asks LinkUp's team to confirm a result reached outside LinkUp. */
export function ResultCheckForm({
  applicationId,
  check,
}: {
  applicationId: string;
  /** What happened with this same milestone, if it was sent before. */
  check?: { state: string; reason: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [evidence, setEvidence] = useState("");
  const [url, setUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  if (check?.state === "confirmed")
    return (
      <p className="flex items-center gap-1.5 text-sm font-bold text-success">
        <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
        Confirmado por LinkUp
      </p>
    );
  if (check?.state === "pending")
    return (
      <p className="text-sm leading-6 text-body">
        Enviaste este resultado para confirmarlo. Lo estamos revisando.
      </p>
    );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const response = await clientRequest("/api/applications/resultado", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ applicationId, evidence, url }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    setSending(false);
    if (response.ok) {
      setOpen(false);
      router.refresh();
    } else setError(payload.error ?? "No pudimos enviarlo.");
  }

  return (
    <div>
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="max-w-[52ch] text-[15px] leading-6 text-body">
            {check?.state === "rejected" ? (
              <>
                <b className="font-bold text-ink">No pudimos confirmarlo.</b>{" "}
                {check.reason}
              </>
            ) : (
              <>
                <b className="font-bold text-ink">¡Bien ahí!</b> Si nos cuentas
                cómo te avisaron, lo confirmamos y tu logro lo dirá.
              </>
            )}
          </p>
          <button
            className={buttonClass({ variant: "secondary", size: "sm" })}
            type="button"
            onClick={() => setOpen(true)}
          >
            {check ? "Enviar otra vez" : "Confirmar mi resultado"}
          </button>
        </div>
      ) : (
        <form className="grid gap-4" onSubmit={submit}>
          <Field
            label="¿Cómo te avisaron?"
            hint="No incluyas tu carnet, tu teléfono ni datos de otras personas."
          >
            <textarea
              className={textareaClass}
              value={evidence}
              onChange={(event) => setEvidence(event.target.value)}
              placeholder="Ej. Publicaron la lista de seleccionados en su página el 12 de enero"
              minLength={10}
              maxLength={500}
              required
            />
          </Field>
          <Field label="Enlace donde se ve" optional>
            <input
              className={controlClass}
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://"
            />
          </Field>
          {error && <FormError>{error}</FormError>}
          <div className="flex flex-wrap gap-2">
            <button
              className={buttonClass({ size: "sm" })}
              type="submit"
              disabled={sending}
            >
              {sending && (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              )}
              Enviar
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
    </div>
  );
}
