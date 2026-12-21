"use client";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "@/lib/cx";

export type SelectOption = { value: string; label: string };

const triggers = {
  // Same frame as controlClass, so it lines up with the inputs around it.
  field:
    "min-h-12 w-full rounded-control border-2 border-line bg-paper px-4 text-base font-semibold text-ink",
  compact:
    "min-h-10 rounded-control border-2 border-line bg-paper px-3 text-sm font-bold text-ink",
  ghost:
    "min-h-9 rounded-full px-3 text-[13px] font-semibold text-body hover:bg-surface aria-expanded:bg-surface",
  // A word of a sentence that can be changed (the home search). It sits in
  // the line of text and className draws it.
  sticker: "",
};
const optionSizes = {
  field: "text-[15px]",
  compact: "text-sm",
  ghost: "text-sm",
  sticker: "text-[17px]",
};

/** The text of the label around a control, without the control itself. */
function labelText(control: HTMLButtonElement) {
  const label = control.labels?.[0];
  if (!label) return undefined;
  const copy = label.cloneNode(true) as HTMLElement;
  for (const item of copy.querySelectorAll("button, input, select, textarea"))
    item.remove();
  return copy.textContent?.trim() || undefined;
}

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
  placeholder,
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
  /**
   * Shown while the value is empty, also when an option has the empty value
   * (the one that clears the choice).
   */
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
  const unanswered = !selected || (current === "" && placeholder !== undefined);
  const label = unanswered ? (placeholder ?? "Seleccionar") : selected.label;
  // The list is the same for every reader: named like the control.
  const [listName, setListName] = useState(ariaLabel);
  // The list is rendered outside any <label> around the button, so the
  // control's name never takes in the options. In a modal dialog it stays
  // inside the dialog: anywhere else it would be inert.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHost(button.current?.closest("dialog") ?? document.body);
  }, []);

  /** Under the button, or above it when there is more room, always on screen. */
  function place() {
    const trigger = button.current?.getBoundingClientRect();
    const panel = list.current;
    if (!trigger || !panel) return;
    if (variant !== "sticker") panel.style.minWidth = `${trigger.width}px`;
    const left = Math.min(trigger.left, innerWidth - panel.offsetWidth - 8);
    panel.style.left = `${Math.max(8, left)}px`;
    // Room above and below, counted on the visible screen even when the
    // button is partly scrolled out of it.
    const start = Math.max(0, trigger.bottom);
    const end = Math.min(innerHeight, trigger.top);
    const below = innerHeight - start;
    const above = end;
    const up = below < Math.min(panel.scrollHeight, 320) + 12 && above > below;
    // As tall as the room on that side, so the last option is never cut off;
    // one option (44 px) is the least it can show.
    const room = (up ? above : below) - 12;
    panel.style.maxHeight = `${Math.min(320, Math.max(52, room))}px`;
    panel.style.top = up
      ? `${Math.max(8, end - panel.offsetHeight - 4)}px`
      : `${start + 4}px`;
  }

  function show() {
    if (disabled || !list.current || !button.current) return;
    setActive(Math.max(0, selectedIndex));
    setListName(ariaLabel ?? labelText(button.current));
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
    <div
      className={cx(
        "relative",
        variant === "field" && "w-full",
        variant === "sticker" && "inline-block max-w-full",
      )}
    >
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
        data-unanswered={unanswered || undefined}
        className={cx(
          variant !== "sticker" &&
            "flex items-center justify-between gap-2 text-left transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted",
          (variant === "field" || variant === "compact") &&
            "hover:border-line-strong focus-visible:border-action aria-expanded:border-navy",
          variant === "ghost" &&
            "focus-visible:ring-2 focus-visible:ring-action",
          triggers[variant],
          className,
        )}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
      >
        {variant === "sticker" ? (
          // Keyed by its text: a new word is a new element, so CSS can
          // animate it coming in while the button keeps the focus.
          <span key={label}>{label}</span>
        ) : (
          <>
            <span className={cx("truncate", unanswered && "text-muted")}>
              {label}
            </span>
            <ChevronDown
              className={cx(
                "size-4 shrink-0 text-muted transition-transform",
                open && "rotate-180",
              )}
              aria-hidden="true"
            />
          </>
        )}
      </button>
      {/* Keys go to the button (aria-activedescendant), so neither the list
          nor its options take focus or keyboard handlers. */}
      {host &&
        createPortal(
          <div
            ref={list}
            id={`${id}-list`}
            popover="manual"
            role="listbox"
            aria-label={listName}
            tabIndex={-1}
            className="fixed inset-auto m-0 max-h-80 overflow-y-auto overscroll-contain rounded-[20px] border-0 bg-paper p-2 font-sans leading-normal tracking-normal text-ink shadow-[0_30px_70px_-28px_rgb(15_49_81/0.6)] [font-variation-settings:normal] [scrollbar-width:thin]"
            // Keep focus on the button.
            onMouseDown={(event) => event.preventDefault()}
          >
            {options.map((option, index) => (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
              <div
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={index === selectedIndex}
                className={cx(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-[13px] px-3.5 font-semibold whitespace-nowrap",
                  optionSizes[variant],
                  index === selectedIndex
                    ? "bg-sun"
                    : index === active && "bg-canvas",
                )}
                onMouseMove={() => index !== active && setActive(index)}
                onClick={() => choose(index)}
              >
                {option.label}
                {index === selectedIndex && (
                  <Check className="size-4 text-ink" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>,
          host,
        )}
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
