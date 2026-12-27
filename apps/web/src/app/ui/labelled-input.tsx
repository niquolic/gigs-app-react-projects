import { useId, type InputHTMLAttributes } from "react";

export const ACCOUNT_BOX = "mt-2 block w-full rounded-xl border border-white/10 bg-[#080f1d] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10";
export const ACCOUNT_LABEL = "block text-sm font-semibold text-slate-300";
export const MIN_PASSWORD_LENGTH = 8;
/** Same rules as LoginRules in the backend. */
export const LOGIN_FIELD = { required: true, minLength: 3, maxLength: 30, pattern: "[A-Za-z0-9][A-Za-z0-9._\\-]*[A-Za-z0-9]", autoComplete: "username", autoCapitalize: "none", spellCheck: false } as const;

type LabelledInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & { label: string; hint?: string; onValueChange: (value: string) => void };

/** Text field of the forms about the account. */
export default function LabelledInput({ label, hint, onValueChange, ...props }: LabelledInputProps) {
  const hintId = useId();
  return (
    <div>
      <label className={ACCOUNT_LABEL}>{label}<input {...props} className={ACCOUNT_BOX} aria-describedby={hint ? hintId : undefined} onChange={(event) => onValueChange(event.target.value)} /></label>
      {hint && <p className="mt-1.5 text-xs leading-5 text-slate-400" id={hintId}>{hint}</p>}
    </div>
  );
}
