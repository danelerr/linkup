"use client";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Plus, Search } from "lucide-react";
import { normalizeText } from "@/lib/catalog-types";
import { controlClass } from "@/components/ui/field";
import { cx } from "@/lib/cx";

export type StartupOption = { slug: string; name: string };
export type StartupChoice =
  | { kind: "existing"; slug: string; name: string }
  | { kind: "new"; name: string };

const MAX_RESULTS = 8;

/**
 * One field for "it's already in LinkUp" and "it's new": type the name, pick
 * a published startup or, when `allowNew`, add the typed name as a new one.
 * Combobox pattern with a text input (aria-autocomplete="list").
 */
export function StartupPicker({
  organizations,
  allowNew,
  onChange,
  placeholder = "Escribe el nombre de la organización",
}: {
  organizations: StartupOption[];
  allowNew: boolean;
  onChange: (choice: StartupChoice) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const typed = normalizeText(query);
  const matches = typed
    ? organizations
        .filter((item) => normalizeText(item.name).includes(typed))
        .sort(
          (a, b) =>
            Number(!normalizeText(b.name).startsWith(typed)) -
            Number(!normalizeText(a.name).startsWith(typed)),
        )
        .slice(0, MAX_RESULTS)
    : [];
  const exact = matches.some((item) => normalizeText(item.name) === typed);
  const canAdd = allowNew && query.trim().length >= 2 && !exact;
  const choices: StartupChoice[] = [
    ...matches.map((item) => ({ kind: "existing" as const, ...item })),
    ...(canAdd ? [{ kind: "new" as const, name: query.trim() }] : []),
  ];
  const showList = open && typed.length > 0;
  const optionId = (index: number) => `${id}-${index}`;

  function choose(index: number) {
    const choice = choices[index];
    if (!choice) return;
    setOpen(false);
    setQuery("");
    onChange(choice);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive(Math.min(choices.length - 1, active + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(Math.max(0, active - 1));
    } else if (event.key === "Enter" && showList && choices.length) {
      // Choosing must not submit the form.
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape" && showList) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        ref={input}
        className={cx(controlClass, "pl-9")}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={
          showList && choices.length ? optionId(active) : undefined
        }
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        maxLength={120}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <div
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-control bg-paper p-1 shadow-popover"
          // Keep focus in the input while the pointer picks an option.
          onMouseDown={(event) => event.preventDefault()}
        >
          {choices.map((choice, index) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
            <div
              key={choice.kind === "existing" ? choice.slug : "new"}
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              className={cx(
                "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[8px] px-3 text-[15px]",
                index === active && "bg-surface",
                choice.kind === "new" && "font-semibold text-action",
              )}
              onMouseMove={() => index !== active && setActive(index)}
              onClick={() => choose(index)}
            >
              {choice.kind === "new" ? (
                <>
                  <Plus className="size-4 shrink-0" aria-hidden="true" />
                  Agregar «{choice.name}» como startup nueva
                </>
              ) : (
                choice.name
              )}
            </div>
          ))}
          {!choices.length && (
            <p className="px-3 py-2.5 text-sm text-muted">
              No encontramos esa startup en LinkUp.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
