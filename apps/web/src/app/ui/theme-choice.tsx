import type { Messages } from "../../lib/messages";
import { THEMES, type Theme } from "../../lib/theme";
import { LABEL } from "./field";

const LABELS = { light: "themeLight", dark: "themeDark" } as const satisfies Record<Theme, keyof Messages>;
/** A few colours of each theme: they are written here because a page only knows the ones of its own theme. */
const SAMPLES: Record<Theme, { ground: string; tickets: string[] }> = {
  light: { ground: "#ffffff", tickets: ["#ff9ec4", "#ffd633", "#86c5ff"] },
  dark: { ground: "#14121a", tickets: ["#ff85c8", "#f2f25a", "#6fd3ff"] },
};

type ThemeChoiceProps = { value: Theme; onChange: (theme: Theme) => void; disabled?: boolean; labels: Messages };

export default function ThemeChoice({ value, onChange, disabled, labels }: ThemeChoiceProps) {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className={LABEL}>{labels.theme}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2.5">
        {THEMES.map((theme) => (
          <label className="flex cursor-pointer flex-col border-2 has-checked:outline-2 has-checked:outline-fg has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-fg has-disabled:cursor-wait has-disabled:opacity-60" key={theme}>
            <span className="grid gap-1 p-2.5" style={{ background: SAMPLES[theme].ground }} aria-hidden="true">{SAMPLES[theme].tickets.map((color) => <span className="h-3" style={{ background: color }} key={color} />)}</span>
            <span className="flex min-h-11 items-center gap-2 border-t-2 px-2.5 font-bold leading-tight">
              <input className="size-5 shrink-0" type="radio" name="theme" checked={value === theme} onChange={() => onChange(theme)} />{labels[LABELS[theme]]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
