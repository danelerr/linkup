"use client";
import { useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

// Marks live only in this browser: LinkUp never learns what someone lacks.
const changed = "linkup:requisitos";
const memory = new Map<string, string>();

function read(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private windows may refuse storage; the marks last while the page does.
  }
  window.dispatchEvent(new Event(changed));
}

function subscribe(notify: () => void) {
  const fromAnotherTab = (event: StorageEvent) => {
    if (event.key) memory.delete(event.key);
    notify();
  };
  window.addEventListener(changed, notify);
  window.addEventListener("storage", fromAnotherTab);
  return () => {
    window.removeEventListener(changed, notify);
    window.removeEventListener("storage", fromAnotherTab);
  };
}

function parse(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/**
 * What the call asks for, as a list to tick off (D-039). It helps the person
 * see what is missing before the date; it decides nothing.
 */
export function RequirementChecklist({
  slug,
  items,
}: {
  slug: string;
  items: string[];
}) {
  const key = `linkup:requisitos:${slug}`;
  const stored = useSyncExternalStore(subscribe, () => read(key), () => "[]");
  const marked = parse(stored).filter((item) => items.includes(item));
  const missing = items.length - marked.length;

  return (
    <div>
      <ul className="grid">
        {items.map((item) => {
          const on = marked.includes(item);
          return (
            <li key={item}>
              <label className="group -mx-3 flex min-h-12 cursor-pointer items-start gap-3.5 rounded-control px-3 py-2.5 transition-colors hover:bg-canvas">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={on}
                  onChange={() =>
                    write(
                      key,
                      JSON.stringify(
                        on ? marked.filter((entry) => entry !== item) : [...marked, item],
                      ),
                    )
                  }
                />
                <svg
                  viewBox="0 0 30 30"
                  className="size-7 shrink-0 overflow-visible rounded-md outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-action"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M5 5.5C11 4 19 4.5 25 5c.6 6 .4 13-.3 20-6 .7-13 .6-19.7.2C4.4 18 4.3 11 5 5.5Z"
                    className="stroke-navy"
                    fill={on ? "var(--color-sun)" : "var(--color-white)"}
                    strokeWidth="2.4"
                  />
                  <path
                    d="M8 15c3 2 5 5 6.5 8C18 14 23 7 30 1"
                    className={cx(
                      "stroke-navy transition-[stroke-dashoffset] duration-300",
                      on ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]",
                    )}
                    pathLength={1}
                    strokeDasharray="1 1.2"
                    strokeWidth="3.8"
                  />
                </svg>
                <span className={cx("pt-0.5 text-[17px] leading-7", on ? "text-ink" : "text-body")}>
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[15px] leading-6 text-body">
        <span role="status">
          {marked.length === 0 ? (
            "Marca lo que ya cumples para ver qué te falta."
          ) : missing === 0 ? (
            <b className="text-success">Ya tienes todo lo que piden.</b>
          ) : (
            <b className="text-ink">
              {missing === 1 ? "Te falta 1" : `Te faltan ${missing}`} de {items.length}.
            </b>
          )}
        </span>{" "}
        Tus marcas quedan solo en este dispositivo.
      </p>
    </div>
  );
}
