import type { AppLanguage } from "@gigs/shared/api/contracts";

export const LANGUAGE_COOKIE = "gigs_language";
export const LANGUAGE_COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 } as const;
/** Set by the proxy on every page request, so that the pages do not have to work the language out again. */
export const LANGUAGE_HEADER = "x-gigs-language";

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

/** Keeps the language in a cookie of this browser. Refresh the page afterwards to see it. */
export async function rememberLanguage(language: AppLanguage) {
  await fetch("/api/language", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language }) });
}
