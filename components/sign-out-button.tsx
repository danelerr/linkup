"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        className={className}
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const result = await authClient.signOut();
            if (result.error) throw new Error();
            router.replace("/");
          } catch {
            setBusy(false);
            setError("No pudimos cerrar la sesión. Intenta de nuevo.");
          }
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        {busy ? "Cerrando…" : "Cerrar sesión"}
      </button>
      {error && (
        <p className="px-3 pt-1 pb-2 text-[13px] text-danger" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
