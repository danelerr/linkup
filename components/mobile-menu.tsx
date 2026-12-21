"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { isPublicSectionActive } from "@/lib/navigation";

const siteSections = [
  { href: "/", label: "Oportunidades" },
  { href: "/organizaciones", label: "Organizaciones" },
  { href: "/acerca", label: "Acerca de LinkUp" },
  { href: "/para-ti", label: "Para ti" },
  { href: "/agregar", label: "Publicar una oportunidad" },
] as const;

/**
 * On phones the header has room for the logo and one action; every section
 * is one tap away in this menu.
 */
export function MobileMenu() {
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        popoverTarget="site-menu"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        className="grid size-11 place-items-center rounded-full bg-white/70 text-ink lg:hidden"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>
      <div
        ref={panel}
        id="site-menu"
        popover="auto"
        onToggle={(event) =>
          setOpen((event as unknown as ToggleEvent).newState === "open")
        }
        className="fixed inset-x-3 top-16 bottom-auto m-0 h-auto w-auto rounded-[24px] border-0 bg-paper p-3 text-ink shadow-popover lg:hidden"
      >
        <nav aria-label="Secciones">
          <ul className="grid gap-1">
            {siteSections.map((section) => {
              const active = isPublicSectionActive(pathname, section.href);
              return (
                <li key={section.href}>
                  <Link
                    href={section.href}
                    aria-current={active ? "page" : undefined}
                    // Close the menu behind the page it opens.
                    onClick={() => panel.current?.hidePopover()}
                    className={cx(
                      "flex min-h-12 items-center rounded-2xl px-4 text-base font-bold",
                      active ? "bg-sun" : "hover:bg-canvas",
                    )}
                  >
                    {section.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
