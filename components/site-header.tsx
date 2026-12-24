import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { AccountMenu } from "@/components/account-menu";
import { Brand } from "@/components/brand";
import { HeaderLink } from "@/components/header-link";
import { MobileMenu } from "@/components/mobile-menu";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1)
    return `${parts[0][0]}${parts.at(-1)?.[0]}`.toUpperCase();
  return value.slice(0, 2).toUpperCase();
}

export async function SiteHeader({
  field,
}: {
  /** CSS color of the field the page opens on; without it, the canvas. */
  field?: string;
}) {
  const user = await getCurrentUser();

  return (
    <header
      className={cx(
        "sticky top-0 z-30",
        !field && "border-b border-line/80 bg-canvas/90 backdrop-blur-md",
      )}
      style={field ? { backgroundColor: field } : undefined}
    >
      <div
        className={cx(
          containerClass,
          "flex h-14 items-center justify-between sm:h-[68px]",
        )}
      >
        <Brand />
        <nav
          className="flex items-center gap-1 text-sm font-semibold sm:gap-2"
          aria-label="Navegación principal"
        >
          <HeaderLink className="max-lg:hidden" href="/">
            Oportunidades
          </HeaderLink>
          <HeaderLink className="max-lg:hidden" href="/organizaciones">
            Organizaciones
          </HeaderLink>
          <HeaderLink className="max-lg:hidden" href="/acerca">
            Acerca de
          </HeaderLink>
          <HeaderLink className="max-lg:hidden" href="/para-ti">
            Para ti
          </HeaderLink>
          {user ? (
            <>
              <HeaderLink className="max-lg:hidden" href="/agregar">
                Publicar
              </HeaderLink>
              <AccountMenu
                name={user.displayName}
                email={user.email}
                initials={initials(user.displayName)}
              />
            </>
          ) : (
            <Link
              className="ml-1 inline-flex min-h-10 items-center rounded-full bg-navy px-4 font-bold text-white transition-transform hover:-rotate-2 motion-reduce:hover:rotate-0"
              href="/ingresar"
            >
              Ingresar
            </Link>
          )}
          <MobileMenu />
        </nav>
      </div>
    </header>
  );
}
