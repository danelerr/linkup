"use client";
import { CalendarPlus, Check, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

const actionClass =
  "flex min-h-[68px] flex-1 flex-col items-center justify-center gap-1.5 rounded-control bg-canvas px-2 text-center text-[13px] leading-tight font-bold text-ink transition-colors hover:bg-surface";

/** Put the date in a calendar, send it to someone, or keep the link. */
export function ShareActions({
  url,
  message,
  calendarHref,
  className,
}: {
  /** Public address of the opportunity. */
  url: string;
  /** What a WhatsApp message says before the link. */
  message: string;
  /** Missing when there is no date to add. */
  calendarHref?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setFailed(false);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className={className}>
      <div className="flex gap-2">
        {calendarHref && (
          <a className={actionClass} href={calendarHref}>
            <CalendarPlus className="size-5" strokeWidth={2} aria-hidden="true" />
            <span>
              Calendario
              <span className="sr-only">: agregar el día del cierre</span>
            </span>
          </a>
        )}
        <a
          className={actionClass}
          href={`https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1c0 1.2.9 2.4 1 2.6s1.8 2.7 4.3 3.8c1.6.7 2.2.7 3 .6s1.5-.6 1.7-1.2.2-1.1.2-1.2-.3-.2-.5-.3Z" />
          </svg>
          <span>
            <span className="sr-only">Compartir por </span>WhatsApp
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </span>
        </a>
        <button className={cx(actionClass, copied && "bg-success-soft text-success")} type="button" onClick={copy}>
          {copied ? (
            <Check className="size-5" strokeWidth={2.4} aria-hidden="true" />
          ) : (
            <Link2 className="size-5" strokeWidth={2} aria-hidden="true" />
          )}
          <span role="status">{copied ? "Copiado" : "Copiar enlace"}</span>
        </button>
      </div>
      {failed && (
        <p className="mt-2 text-[13px] font-medium text-danger" role="alert">
          No pudimos copiarlo. Cópialo desde la barra de direcciones.
        </p>
      )}
    </div>
  );
}
