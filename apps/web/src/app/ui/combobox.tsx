"use client";

import { useId, useState, type InputHTMLAttributes, type KeyboardEvent, type Ref } from "react";
import { normalize } from "../../lib/text";

export type ComboboxOption = { key: string; value: string; detail?: string };

export type ComboboxProps<T extends ComboboxOption = ComboboxOption> = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "list"> & {
  ref?: Ref<HTMLInputElement>;
  value: string;
  options: T[];
  onValueChange: (value: string) => void;
  onPick: (option: T) => void;
  maxOptions?: number;
  /** Set to false when the server already chose the options: it can know a city by another name than the one shown. */
  filtered?: boolean;
};

/** Free text field with suggestions. The parent must be positioned: the list takes its full width. */
export default function Combobox<T extends ComboboxOption>({ value, options, onValueChange, onPick, maxOptions = 5, filtered = true, onKeyDown, onBlur, ...inputProps }: ComboboxProps<T>) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const query = normalize(value);
  const matches = open
    ? options.filter((option) => !filtered || (normalize(option.value).includes(query) && (option.detail || option.value !== value))).slice(0, maxOptions)
    : [];
  const expanded = matches.length > 0;
  const activeOption = matches[active];

  const close = () => { setOpen(false); setActive(-1); };
  const pick = (option: T) => { onPick(option); close(); };

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) { setOpen(true); return; }
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => (current < 0 && step < 0 ? matches.length - 1 : (current + step + matches.length) % matches.length));
      return;
    }
    if (event.key === "Enter" && activeOption) { event.preventDefault(); pick(activeOption); return; }
    // Escape first closes the suggestions, and only then the surrounding dialog.
    if (event.key === "Escape" && expanded) { event.preventDefault(); event.stopPropagation(); close(); return; }
    onKeyDown?.(event);
  }

  return (
    <>
      <input
        {...inputProps}
        type="text"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={activeOption ? `${listId}-${active}` : undefined}
        value={value}
        onChange={(event) => { onValueChange(event.target.value); setOpen(event.target.value.trim() !== ""); setActive(-1); }}
        onKeyDown={handleKeyDown}
        onBlur={(event) => { close(); onBlur?.(event); }}
      />
      {expanded && <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden border-2 border-fg bg-field text-on-field">
        {matches.map((option, index) => <li
          key={option.key}
          id={`${listId}-${index}`}
          role="option"
          aria-selected={index === active}
          className={`flex cursor-pointer items-baseline justify-between gap-3 px-3.5 py-3 font-semibold ${index === active ? "bg-yellow text-ink" : "hover:bg-yellow hover:text-ink"}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => pick(option)}
        ><span className="min-w-0 truncate">{option.value}</span>{option.detail && <span className="type-print min-w-0 truncate text-sm">{option.detail}</span>}</li>)}
      </ul>}
    </>
  );
}
