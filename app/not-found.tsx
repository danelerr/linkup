import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { Sticker } from "@/components/stickers";
import { buttonClass, textLinkClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <SiteShell className="grid place-items-center py-24">
      <div className="max-w-lg text-center">
        <Sticker
          kind="inter"
          className="mx-auto mb-7 size-32 -rotate-[8deg] drop-shadow-[0_4px_0_rgb(15_49_81/0.16)]"
        />
        <h1 className="text-[2.25rem] leading-[1.05] font-bold tracking-[-0.03em] sm:text-[3rem]">
          No encontramos esta página
        </h1>
        <p className="mt-3 text-base leading-7 text-body">
          Puede que el enlace haya cambiado o que la oportunidad ya no esté
          publicada.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <Link className={buttonClass()} href="/">
            Ver oportunidades abiertas
          </Link>
          <Link className={textLinkClass} href="/organizaciones">
            Ver organizaciones
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
