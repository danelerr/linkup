"use client";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "@/lib/cx";

export type SelectOption = { value: string; label: string };

const triggers = {
  // Same frame as controlClass, so it lines up with the inputs around it.
  field:
    "min-h-11 w-full rounded-control border border-line-strong bg-paper px-3 text-base text-ink",
  compact:
    "min-h-10 rounded-control border border-line-strong bg-paper px-3 text-sm font-semibold text-ink",
  ghost:
    "min-h-9 rounded-full px-3 text-[13px] font-semibold text-body hover:bg-surface aria-expanded:bg-surface",
};

/**
 * A select with its own list instead of the browser's. It follows the
 * select-only combobox pattern: focus stays on the button and the arrow keys,
 * Home, End, Enter, Escape and typed letters move through the options. The
 * list is a popover, so it shows above dialogs such as the filters.
 */
export function Select({
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  placeholder = "Seleccionar",
  required = false,
  disabled = false,
  variant = "field",
  className,
  "aria-label": ariaLabel,
}: {
  options: SelectOption[];
  /** Controlled value; leave it out and use defaultValue with name in forms. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  variant?: keyof typeof triggers;
  className?: string;
  "aria-label"?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const id = useId();
  const optionId = (index: number) => `${id}-${index}`;
  const selectedIndex = options.findIndex((option) => option.value === current);
  const selected = options[selectedIndex];

  function place() {
    const trigger = button.current?.getBoundingClientRect();
    const panel = list.current;
    if (!trigger || !panel) return;
    panel.style.minWidth = `${trigger.width}px`;
    const left = Math.min(trigger.left, innerWidth - panel.offsetWidth - 8);
    panel.style.left = `${Math.max(8, left)}px`;
    const below = innerHeight - trigger.bottom;
    const above = trigger.top;
    const height = panel.offsetHeight;
    panel.style.top =
      below < height + 8 && above > below
        ? `${Math.max(8, trigger.top - height - 4)}px`
        : `${trigger.bottom + 4}px`;
  }

  function show() {
    if (disabled || !list.current) return;
    setActive(Math.max(0, selectedIndex));
    list.current.showPopover();
    place();
    setOpen(true);
  }

  function hide() {
    if (list.current?.matches(":popover-open")) list.current.hidePopover();
    setOpen(false);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    if (value === undefined) setOwn(option.value);
    if (option.value !== current) onChange?.(option.value);
    hide();
    button.current?.focus();
  }

  /** Index of the next option starting with what was typed in the last 0.6 s. */
  function typeahead(key: string, from: number) {
    const now = Date.now();
    const text =
      (now - typed.current.at < 600 ? typed.current.text : "") +
      key.toLocaleLowerCase();
    typed.current = { text, at: now };
    const ordered = [...options.slice(from), ...options.slice(0, from)];
    const match = ordered.find((option) =>
      option.label.toLocaleLowerCase().startsWith(text),
    );
    return match ? options.indexOf(match) : -1;
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const printable = event.key.length === 1 && !event.ctrlKey && !event.metaKey;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        show();
      } else if (printable) {
        // Like the native select: typing picks an option without opening.
        const index = typeahead(event.key, selectedIndex + 1);
        if (index >= 0) choose(index);
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
      PageDown: Math.min(last, active + 8),
      PageUp: Math.max(0, active - 8),
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      // Keep a surrounding dialog open.
      event.preventDefault();
      event.stopPropagation();
      hide();
    } else if (event.key === "Tab") {
      hide();
    } else if (printable) {
      const index = typeahead(event.key, active + 1);
      if (index >= 0) setActive(index);
    }
  }

  useEffect(() => {
    if (!open) return;
    document.getElementById(optionId(active))?.scrollIntoView({
      block: "nearest",
    });
  });

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!button.current?.contains(target) && !list.current?.contains(target))
        hide();
    }
    document.addEventListener("pointerdown", onPointerDown);
    addEventListener("resize", place);
    addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      removeEventListener("resize", place);
      removeEventListener("scroll", place, true);
    };
  });

  return (
    <div className={cx("relative", variant === "field" && "w-full")}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        className={cx(
          "flex items-center justify-between gap-2 text-left transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted",
          variant !== "ghost" &&
            "hover:border-ink/35 focus-visible:border-action focus-visible:ring-1 focus-visible:ring-action aria-expanded:border-action",
          variant === "ghost" &&
            "focus-visible:ring-2 focus-visible:ring-action",
          triggers[variant],
          className,
        )}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
      >
        <span className={cx("truncate", !selected && "text-muted")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cx(
            "size-4 shrink-0 text-muted transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>
      {/* Keys go to the button (aria-activedescendant), so neither the list
          nor its options take focus or keyboard handlers. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events */}
      <div
        ref={list}
        id={`${id}-list`}
        popover="manual"
        role="listbox"
        tabIndex={-1}
        className="fixed inset-auto m-0 max-h-72 overflow-y-auto rounded-control border-0 bg-paper p-1 text-ink shadow-popover"
        // Keep focus on the button, and stop a wrapping <label> from
        // turning the click into another click on the button.
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => event.preventDefault()}
      >
        {options.map((option, index) => (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
          <div
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={index === selectedIndex}
            className={cx(
              "flex min-h-10 cursor-pointer items-center justify-between gap-4 rounded-[8px] px-3 whitespace-nowrap",
              variant === "field" ? "text-[15px]" : "text-sm",
              index === active && "bg-surface",
              index === selectedIndex && "font-semibold",
            )}
            onMouseMove={() => index !== active && setActive(index)}
            onClick={() => choose(index)}
          >
            {option.label}
            {index === selectedIndex && (
              <Check className="size-4 text-action" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      {required ? (
        // Native validation for a required choice, placed under the button.
        <input
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          required
          value={current}
          onChange={() => {}}
        />
      ) : (
        name && <input type="hidden" name={name} value={current} />
      )}
    </div>
  );
}
