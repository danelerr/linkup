"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { cx } from "@/lib/cx";

const itemClass =
  "flex min-h-10 w-full items-center gap-2.5 rounded-control px-3 text-sm font-medium text-ink transition-colors hover:bg-surface disabled:opacity-60";

/** The avatar in the header: who is signed in, the profile and sign-out. */
export function AccountMenu({
  name,
  email,
  initials,
}: {
  name: string;
  email: string;
  initials: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Clicking outside or pressing Escape closes it.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative ml-1" ref={root}>
      <button
        ref={button}
        type="button"
        className={cx(
          "grid size-9 place-items-center rounded-full font-meta text-xs font-semibold text-action transition-colors",
          open ? "bg-line" : "bg-surface hover:bg-line",
        )}
        aria-label={`Tu cuenta, ${name}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {initials}
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute top-full right-0 z-40 mt-2 w-64 rounded-panel bg-paper p-1.5 shadow-popover"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="truncate text-[13px] text-muted">{email}</p>
          </div>
          <Link
            className={itemClass}
            href="/para-ti/perfil"
            onClick={() => setOpen(false)}
          >
            <UserRound className="size-4" aria-hidden="true" />
            Perfil
          </Link>
          <div className="mx-3 my-1.5 border-t border-line" />
          <SignOutButton className={itemClass} />
        </div>
      )}
    </div>
  );
}
