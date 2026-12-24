import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { Sticker } from "@/components/stickers";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import { isOffToken } from "@/lib/notices";

export const metadata: Metadata = {
  title: "Correos de LinkUp",
  robots: { index: false, follow: false },
};

export default async function NoticesOffPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const value = (key: string) =>
    typeof params[key] === "string" ? params[key] : "";
  const done = value("listo") === "1";
  const valid = isOffToken(value("u"), value("t"));
  const query = new URLSearchParams({ u: value("u"), t: value("t") });
  return (
    <SiteShell className="grid place-items-center py-24" closing={null}>
      <div className="grid max-w-[32rem] justify-items-center text-center">
        <Sticker kind={done ? "sent" : "bell"} className="size-24 -rotate-6" />
        <h1 className="mt-6 text-[2.25rem] leading-[1.05] font-bold tracking-[-0.03em] text-balance">
          {done
            ? "Listo, no te escribimos más"
            : valid
              ? "¿Dejar de recibir correos?"
              : "Este enlace no es válido"}
        </h1>
        <p className="mt-4 text-lg leading-7 text-body">
          {done
            ? "Tus guardados y alertas siguen en LinkUp. Puedes volver a activar los correos en tu perfil."
            : valid
              ? "No te avisaremos cuando cierre algo que guardaste, haya algo nuevo para tus alertas o cambie una postulación. Los códigos para ingresar siguen llegando."
              : "Puedes activar o apagar los correos desde tu perfil."}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {!done && valid && (
            <form method="post" action={`/api/avisos/baja?${query}`}>
              <input type="hidden" name="volver" value="1" />
              <button className={buttonClass()} type="submit">
                Dejar de recibirlos
              </button>
            </form>
          )}
          <Link
            className={done || !valid ? buttonClass() : textLinkClass}
            href={done ? "/" : "/para-ti/perfil"}
          >
            {done ? "Ver oportunidades" : "Ir a mi perfil"}
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
