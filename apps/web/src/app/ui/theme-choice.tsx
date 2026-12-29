import type { Messages } from "../../lib/messages";
import { isFreeTheme, THEMES, type Theme } from "../../lib/theme";
import OptionCards from "./option-cards";

const LABELS = { light: "themeLight", dark: "themeDark", citrus: "themeCitrus", retro: "themeRetro", coral: "themeCoral" } as const satisfies Record<Theme, keyof Messages>;

type ThemeChoiceProps = { value: Theme; onChange: (theme: Theme) => void; disabled?: boolean; premium: boolean; /** By default, the look of the site. */ legend?: string; name?: string; labels: Messages };

export default function ThemeChoice({ legend, name = "theme", labels, ...props }: ThemeChoiceProps) {
  const options = THEMES.map((theme) => ({
    value: theme, label: labels[LABELS[theme]], premium: !isFreeTheme(theme),
    // The attribute gives its colours to this part of the page only.
    sample: <span className="grid gap-1 bg-page p-2.5" data-theme={theme}><span className="h-3 bg-pink" /><span className="h-3 bg-yellow" /><span className="h-3 bg-sky" /></span>,
  }));
  return <OptionCards {...props} name={name} legend={legend ?? labels.theme} options={options} labels={labels} />;
}
