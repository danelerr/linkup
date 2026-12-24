"use client";

import { useState } from "react";
import { Check, checkClass, FormError } from "@/components/ui/field";
import { clientRequest } from "@/lib/client-request";

/** One switch for every email LinkUp sends on its own. */
export function EmailNoticesForm({
  email,
  initialEnabled,
  daily,
}: {
  email: string;
  initialEnabled: boolean;
  /** The daily summary is configured, not only application changes. */
  daily: boolean;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function change(next: boolean) {
    setEnabled(next);
    setSaving(true);
    setError("");
    setStatus("");
    const response = await clientRequest("/api/avisos", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ enabled: next }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    setSaving(false);
    if (response.ok) setStatus(next ? "Activados." : "Apagados.");
    else {
      setEnabled(!next);
      setError(payload.error ?? "No pudimos guardar el cambio.");
    }
  }

  return (
    <section
      className="scroll-mt-28 rounded-panel bg-paper p-5 shadow-paper sm:p-6"
      id="correos"
    >
      <h2 className="text-base font-semibold">Correos</h2>
      <Check
        className="mt-3"
        input={
          <input
            className={`mt-[3px] ${checkClass}`}
            type="checkbox"
            checked={enabled}
            disabled={saving}
            onChange={(event) => change(event.target.checked)}
          />
        }
      >
        Avisarme a <b className="font-bold break-all text-ink">{email}</b>{" "}
        {daily
          ? "cuando esté por cerrar algo que guardé, haya algo nuevo para mis alertas o una organización cambie mi postulación."
          : "cuando una organización cambie mi postulación."}
      </Check>
      <p className="mt-2 min-h-5 text-sm text-body" role="status">
        {status}
      </p>
      {error && <FormError>{error}</FormError>}
    </section>
  );
}
