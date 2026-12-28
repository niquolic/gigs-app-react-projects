import type { ReactNode } from "react";

/** Shared look of the text boxes and of the lists: compose BOX with a state, then with FOCUS on the element that takes the focus. */
export const BOX = "w-full border-2 bg-field text-base font-semibold text-on-field";
export const BOX_OK = "border-fg";
export const BOX_ERROR = "border-danger";
export const FOCUS = "outline-none placeholder:font-medium placeholder:text-on-field/65 focus:outline-3 focus:outline-offset-2 focus:outline-fg";
/** Usual text box, on one line. */
export const INPUT = `${BOX} ${FOCUS} block h-13 px-3.5`;
export const LABEL = "font-bold";

type FieldProps = { id: string; label: string; error?: string; hint?: string; action?: ReactNode; children: ReactNode };

/** Label, control and help text. The control points to the help with `aria-describedby={`${id}-help`}`. */
export default function Field({ id, label, error, hint, action, children }: FieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex h-6 items-center justify-between gap-2"><label className={LABEL} htmlFor={id}>{label}</label>{action}</div>
      <div className="relative">{children}</div>
      {error ? <p className="mt-1.5 text-sm font-bold text-danger" id={`${id}-help`} role="alert">{error}</p> : hint && <p className="mt-1.5 text-sm text-soft" id={`${id}-help`}>{hint}</p>}
    </div>
  );
}
