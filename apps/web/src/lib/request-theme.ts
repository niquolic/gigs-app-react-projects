import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_THEME, isTheme, THEME_COOKIE, type Theme } from "./theme";

/** Theme of the page being rendered on the server: the one of the last account on this browser, or the default one. */
export async function requestTheme(): Promise<Theme> {
  const theme = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(theme) ? theme : DEFAULT_THEME;
}
