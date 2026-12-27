"use client";

import { useId, useState, type InputHTMLAttributes, type KeyboardEvent, type Ref } from "react";

export type ComboboxOption = { key: string; value: string; detail?: string };

export type ComboboxProps<T extends ComboboxOption = ComboboxOption> = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "list"> & {
  ref?: Ref<HTMLInputElement>;
  value: string;
  options: T[];
  onValueChange: (value: string) => void;
  onPick: (option: T) => void;
  maxOptions?: number;
};

export const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

/** Free text field with suggestions. The parent must be positioned: the list takes its full width. */
export default function Combobox<T extends ComboboxOption>({ value, options, onValueChange, onPick, maxOptions = 5, onKeyDown, onBlur, ...inputProps }: ComboboxProps<T>) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const query = normalize(value);
  const matches = open
    ? options.filter((option) => normalize(option.value).includes(query) && (option.detail || option.value !== value)).slice(0, maxOptions)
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
      {expanded && <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-10 mt-1.5 overflow-hidden rounded-xl border border-white/15 bg-[#18233a] p-1 shadow-xl shadow-black/50">
        {matches.map((option, index) => <li
          key={option.key}
          id={`${listId}-${index}`}
          role="option"
          aria-selected={index === active}
          className={`flex cursor-pointer items-baseline justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-100 ${index === active ? "bg-indigo-400/20" : "hover:bg-white/[0.06]"}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => pick(option)}
        ><span className="min-w-0 truncate">{option.value}</span>{option.detail && <span className="min-w-0 truncate text-xs text-slate-400">{option.detail}</span>}</li>)}
      </ul>}
    </>
  );
}
