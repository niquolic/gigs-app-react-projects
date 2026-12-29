import type { ReactNode } from "react";
import type { Messages } from "../../lib/messages";
import { ButtonLink } from "./button";
import { LABEL } from "./field";

export type Option<Value extends string> = { value: Value; label: string; /** Drawing of the choice. */ sample: ReactNode; /** For subscribers. */ premium: boolean };

type OptionCardsProps<Value extends string> = {
  /** Shared by the radio buttons: only one group of the page has it. */
  name: string;
  legend: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
  /** Whether the reader has what the subscription opens. */
  premium: boolean;
  labels: Messages;
};

/** Cards to pick one look among several. Those of the subscription stay visible, but closed, without it. */
export default function OptionCards<Value extends string>({ name, legend, options, value, onChange, disabled, premium, labels }: OptionCardsProps<Value>) {
  const closed = !premium && options.some((option) => option.premium);
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className={LABEL}>{legend}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2.5">
        {options.map((option) => {
          const locked = option.premium && !premium;
          return (
            <label className={`flex flex-col border-2 has-checked:outline-2 has-checked:outline-fg has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fg ${locked ? "cursor-not-allowed" : "cursor-pointer has-disabled:cursor-wait has-disabled:opacity-60"}`} key={option.value}>
              <span className="block" aria-hidden="true">{option.sample}</span>
              <span className="flex min-h-11 flex-1 items-center gap-2 border-t-2 px-2.5 py-1.5 font-bold leading-tight">
                <input className="size-5 shrink-0" type="radio" name={name} disabled={locked} checked={value === option.value} onChange={() => onChange(option.value)} />
                <span className="min-w-0">{option.label}{locked && <span className="type-print block text-xs text-soft">{labels.premiumTag}</span>}</span>
              </span>
            </label>
          );
        })}
      </div>
      {closed && <p className="mt-2.5 leading-snug">{labels.premiumOptions} <ButtonLink variant="link" href="/dashboard/subscription">{labels.seeSubscription}</ButtonLink></p>}
    </fieldset>
  );
}
