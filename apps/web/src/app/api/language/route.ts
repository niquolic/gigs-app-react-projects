import { isLanguage, LANGUAGE_COOKIE } from "@/lib/language";
import { preferenceRoute } from "@/lib/preference-route";

export const PUT = preferenceRoute("language", LANGUAGE_COOKIE, isLanguage);
