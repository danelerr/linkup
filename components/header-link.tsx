"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { isPublicSectionActive } from "@/lib/navigation";

/** A main navigation link, marked while its section is open. */
export function HeaderLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = isPublicSectionActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "rounded-full px-3 py-2 transition-colors",
        // The pen underline marks where you are (docs/marca.md).
        active ? "scribbled text-ink" : "text-muted hover:text-action",
        className,
      )}
    >
      {children}
    </Link>
  );
}
