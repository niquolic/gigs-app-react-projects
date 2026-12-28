import type { MetadataRoute } from "next";
import { localizedPath, PUBLIC_PATHS } from "../lib/public-paths";
import { SITE_URL } from "../lib/site";

/** Every public page, in both languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((path) => {
    const languages = { fr: SITE_URL + localizedPath(path, "fr"), en: SITE_URL + localizedPath(path, "en") };
    return Object.values(languages).map((url) => ({ url, alternates: { languages: { ...languages, "x-default": languages.fr } } }));
  });
}
