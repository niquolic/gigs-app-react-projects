import type { InputHTMLAttributes } from "react";

export const ACCOUNT_BOX = "mt-2 block w-full rounded-xl border border-white/10 bg-[#080f1d] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10";
export const ACCOUNT_LABEL = "block text-sm font-semibold text-slate-300";
export const MIN_PASSWORD_LENGTH = 8;

type LabelledInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & { label: string; onValueChange: (value: string) => void };

/** Text field of the forms about the account. */
export default function LabelledInput({ label, onValueChange, ...props }: LabelledInputProps) {
  return <label className={ACCOUNT_LABEL}>{label}<input {...props} className={ACCOUNT_BOX} onChange={(event) => onValueChange(event.target.value)} /></label>;
}
