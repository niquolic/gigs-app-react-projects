/** Address of a profile on this site. */
export const profilePath = (login: string) => `/u/${login}`;

const PROFILE_PATH = /^\/u\/[A-Za-z0-9][A-Za-z0-9._-]{1,28}[A-Za-z0-9]$/;

/**
 * Page to open after a login. Only profiles: this value comes from the address bar, and must never send people
 * to another site.
 */
export const returnPath = (value: unknown) => typeof value === "string" && PROFILE_PATH.test(value) ? value : undefined;

export const withReturnPath = (href: string, next: string | undefined) => next ? `${href}${href.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}` : href;
