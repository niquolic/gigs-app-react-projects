/** Choices kept on this browser, so that the server draws the pages the right way at once, even without an account. */
export const PREFERENCE_COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 } as const;

/** Keeps a choice in a cookie of this browser. Refresh the page afterwards to see it. */
export async function rememberPreference(name: "language" | "theme", value: string) {
  await fetch(`/api/${name}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [name]: value }) });
}
