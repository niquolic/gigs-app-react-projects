import type { AppLanguage } from "@gigs/shared/api/contracts";

export const LANGUAGE_COOKIE = "showmory_language";
/** Set by the proxy on every page request, so that the pages do not have to work the language out again. */
export const LANGUAGE_HEADER = "x-gigs-language";
/** Set by the proxy too: a layout does not know the address of its page. */
export const PATH_HEADER = "x-gigs-path";

export const isLanguage = (value: unknown): value is AppLanguage => value === "fr" || value === "en";

/**
 * Best language for the "Accept-Language" of a browser: English when it asks for neither. Robots that build
 * link previews send nothing, and get French.
 */
export function browserLanguage(accepted: string | null): AppLanguage {
  if (!accepted?.trim()) return "fr";
  const languages = accepted.split(",").map((entry) => {
    const [tag, ...parameters] = entry.trim().toLowerCase().split(/\s*;\s*/);
    const quality = parameters.find((parameter) => parameter.startsWith("q="));
    return { language: tag.split("-")[0], quality: quality ? Number(quality.slice(2)) || 0 : 1 };
  });
  return languages.filter(({ quality }) => quality > 0).sort((a, b) => b.quality - a.quality).map(({ language }) => language).find(isLanguage) ?? "en";
}
