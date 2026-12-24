"use client";

import { Check, LoaderCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { controlClass, Field, FormError } from "@/components/ui/field";
import { clientRequest } from "@/lib/client-request";

export function AdminResultActions({
  applicationId,
  status,
}: {
  applicationId: string;
  status: string;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  async function decide(decision: "confirmed" | "rejected") {
    setLoading(decision);
    setError("");
    const response = await clientRequest("/api/admin/results", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ applicationId, status, decision, reason }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    setLoading("");
    if (response.ok) router.refresh();
    else setError(payload.error ?? "No pudimos guardar la decisión.");
  }

  const icon = (decision: string, Icon: typeof Check) =>
    loading === decision ? (
      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
    ) : (
      <Icon className="size-4" aria-hidden="true" />
    );

  return (
    <div className="mt-5 grid gap-4 rounded-control bg-surface p-4">
      <Field
        label="Cómo lo comprobaste, o qué faltó"
        hint="Si no lo confirmas, la persona lee este texto."
      >
        <input
          className={controlClass}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={300}
          placeholder="Su nombre está en la lista publicada…"
        />
      </Field>
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-2">
        <button
          className={buttonClass({ size: "sm" })}
          type="button"
          disabled={Boolean(loading)}
          onClick={() => decide("confirmed")}
        >
          {icon("confirmed", Check)}
          Confirmar
        </button>
        <button
          className={buttonClass({ variant: "danger", size: "sm" })}
          type="button"
          disabled={Boolean(loading)}
          onClick={() => decide("rejected")}
        >
          {icon("rejected", X)}
          No se pudo confirmar
        </button>
      </div>
    </div>
  );
}
