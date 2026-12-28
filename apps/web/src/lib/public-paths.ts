import type { AppLanguage } from "@gigs/shared/api/contracts";

/** Pages that explain what the application does. Their address says it too, in each language: the folder has the French one. */
export const GUIDE_PATHS = {
  diary: { fr: "/carnet-de-concerts", en: "/en/concert-diary" },
  stats: { fr: "/statistiques-de-concerts", en: "/en/concert-stats" },
  import: { fr: "/importer-ses-concerts", en: "/en/import-concerts" },
  friends: { fr: "/concerts-entre-amis", en: "/en/concerts-with-friends" },
} as const satisfies Record<string, Record<AppLanguage, string>>;
export type GuideName = keyof typeof GUIDE_PATHS;
export const GUIDES = Object.keys(GUIDE_PATHS) as GuideName[];

const ENGLISH = "/en";
/** The other public pages. In English, they have the same address after "/en". */
const SHARED_PATHS = ["/", "/login", "/register", "/legal/notice", "/legal/terms", "/legal/privacy"];

/** French address of every public page: it is also the one of its file. */
export const PUBLIC_PATHS = [...SHARED_PATHS.slice(0, 1), ...GUIDES.map((name) => GUIDE_PATHS[name].fr), ...SHARED_PATHS.slice(1)];

const ENGLISH_PATHS = new Map<string, string>([
  ...SHARED_PATHS.map((path) => [path, path === "/" ? ENGLISH : ENGLISH + path] as const),
  ...GUIDES.map((name) => [GUIDE_PATHS[name].fr, GUIDE_PATHS[name].en] as const),
]);
const FRENCH_PATHS = new Map([...ENGLISH_PATHS].map(([french, english]) => [english, french]));

/** Pages that search engines must never show: the ones of the members, and the ones opened from an email. */
export const PRIVATE_PATHS = ["/dashboard", "/u", "/forgot-password", "/reset-password", "/confirm-email"];

/** Address of a page in a language. The pages that are not public have a single one. */
export const localizedPath = (path: string, language: AppLanguage) => (language === "en" ? ENGLISH_PATHS.get(path) : undefined) ?? path;

/** File of the page at this address, and its language when the address gives it. */
export function readAddress(pathname: string): { path: string; language?: AppLanguage } {
  const french = FRENCH_PATHS.get(pathname);
  if (french) return { path: french, language: "en" };
  return GUIDES.some((name) => GUIDE_PATHS[name].fr === pathname) ? { path: pathname, language: "fr" } : { path: pathname };
}
