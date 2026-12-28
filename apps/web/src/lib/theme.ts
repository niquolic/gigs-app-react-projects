export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_COOKIE = "showmory_theme";

export const isTheme = (value: unknown): value is Theme => THEMES.includes(value as Theme);

/** Colours the page at once, without loading it again. The stylesheet reads this attribute. */
export function showTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
