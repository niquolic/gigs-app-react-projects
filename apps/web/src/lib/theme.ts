type Look = { /** Open to everyone. The others come with the subscription: the server checks it too. */ free: boolean; scheme: "light" | "dark"; /** Colour of the browser around the page: `--page` in globals.css. */ ground: string };

/** Every look of the site. Its colours are in globals.css, under the same name. */
export const LOOKS = {
  light: { free: true, scheme: "light", ground: "#ffffff" },
  dark: { free: true, scheme: "dark", ground: "#14121a" },
  citrus: { free: false, scheme: "light", ground: "#ffffff" },
  retro: { free: false, scheme: "light", ground: "#fbfbf8" },
  coral: { free: false, scheme: "light", ground: "#ffffff" },
} as const satisfies Record<string, Look>;

export type Theme = keyof typeof LOOKS;
export const THEMES = Object.keys(LOOKS) as Theme[];
export const DEFAULT_THEME: Theme = "light";

export const THEME_COOKIE = "showmory_theme";

export const isTheme = (value: unknown): value is Theme => THEMES.includes(value as Theme);
export const isFreeTheme = (theme: Theme) => LOOKS[theme].free;

/** Colours the page at once, without loading it again. The stylesheet reads this attribute. */
export function showTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
