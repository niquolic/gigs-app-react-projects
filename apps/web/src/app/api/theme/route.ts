import { preferenceRoute } from "@/lib/preference-route";
import { isTheme, THEME_COOKIE } from "@/lib/theme";

export const PUT = preferenceRoute("theme", THEME_COOKIE, isTheme);
