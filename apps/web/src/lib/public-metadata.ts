import "server-only";
import type { Metadata } from "next";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import englishPreview from "../assets/preview-en.png";
import frenchPreview from "../assets/preview-fr.png";
import { localizedPath } from "./public-paths";
import { publicMessages } from "./public-messages";
import { SITE_NAME } from "./site";

const PREVIEWS = { fr: frenchPreview, en: englishPreview };

/** What a link to the site shows in a message or on a social network. */
export function linkPreview(language: AppLanguage, { title, description }: { title: string; description: string }): Metadata {
  const { locale, preview } = publicMessages[language].site;
  const { src, width, height } = PREVIEWS[language];
  const images = [{ url: src, width, height, alt: preview }];
  return {
    openGraph: { type: "website", siteName: SITE_NAME, title, description, locale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

type PublicPage = { /** French address. */ path: string; language: AppLanguage; title: string; description: string; /** The title is already complete, with the name of the site. */ whole?: boolean };

/** Metadata of a page for search engines: its one address in this language, and the same page in the other one. */
export function publicMetadata({ path, language, title, description, whole = false }: PublicPage): Metadata {
  const canonical = localizedPath(path, language);
  const preview = linkPreview(language, { title, description });
  return {
    title: whole ? { absolute: title } : title,
    description,
    alternates: { canonical, languages: { fr: localizedPath(path, "fr"), en: localizedPath(path, "en"), "x-default": localizedPath(path, "fr") } },
    ...preview,
    openGraph: { ...preview.openGraph, url: canonical },
  };
}
