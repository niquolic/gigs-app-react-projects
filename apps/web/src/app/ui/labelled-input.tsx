import { useId, type InputHTMLAttributes } from "react";
import { BOX_OK, INPUT, LABEL } from "./field";

export const MIN_PASSWORD_LENGTH = 8;
/** Same rules as LoginRules in the backend. */
export const LOGIN_FIELD = { required: true, minLength: 3, maxLength: 30, pattern: "[A-Za-z0-9][A-Za-z0-9._\\-]*[A-Za-z0-9]", autoComplete: "username", autoCapitalize: "none", spellCheck: false } as const;

type LabelledInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & { label: string; hint?: string; onValueChange: (value: string) => void };

/** Text field of the forms about the account. */
export default function LabelledInput({ label, hint, onValueChange, ...props }: LabelledInputProps) {
  const hintId = useId();
  return (
    <div>
      <label className={`block ${LABEL}`}>{label}<input {...props} className={`${INPUT} ${BOX_OK} mt-1.5`} aria-describedby={hint ? hintId : undefined} onChange={(event) => onValueChange(event.target.value)} /></label>
      {hint && <p className="mt-1.5 text-sm leading-snug text-soft" id={hintId}>{hint}</p>}
    </div>
  );
}
