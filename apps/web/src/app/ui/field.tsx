import type { ReactNode } from "react";

/** Shared look of the text boxes: compose BOX with a state, then with FOCUS on the element that takes the focus. */
export const BOX = "w-full rounded-xl border bg-[#0b1220] text-base text-white transition";
export const BOX_OK = "border-white/15 hover:border-white/25";
export const BOX_ERROR = "border-rose-400/70";
export const FOCUS = "outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/15";

type FieldProps = { id: string; label: string; error?: string; hint?: string; action?: ReactNode; children: ReactNode };

/** Label, control and help text. The control points to the help with `aria-describedby={`${id}-help`}`. */
export default function Field({ id, label, error, hint, action, children }: FieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex h-5 items-center justify-between gap-2"><label className="text-sm font-semibold text-slate-200" htmlFor={id}>{label}</label>{action}</div>
      <div className="relative">{children}</div>
      {error ? <p className="mt-1.5 text-xs text-rose-300" id={`${id}-help`} role="alert">{error}</p> : hint && <p className="mt-1.5 text-xs text-slate-400" id={`${id}-help`}>{hint}</p>}
    </div>
  );
}
