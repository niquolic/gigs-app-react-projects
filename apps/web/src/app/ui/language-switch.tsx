"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { rememberPreference } from "../../lib/preference-cookie";
import { localizedPath, readAddress } from "../../lib/public-paths";
import Button from "./button";

const OTHER = {
  fr: { language: "en", name: "English", label: "Read this page in English" },
  en: { language: "fr", name: "Français", label: "Lire cette page en français" },
} as const;

/** Shows the page in the other language, and keeps that choice. What was typed in the page stays. */
export default function LanguageSwitch({ language, className = "" }: { language: AppLanguage; className?: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const other = OTHER[language];

  async function change() {
    setSaving(true);
    try {
      await rememberPreference("language", other.language);
      const url = new URL(window.location.href);
      // "?lang=" and the address of a public page would win over the choice. The rest stays: it can hold the token of an email.
      const path = localizedPath(readAddress(url.pathname).path, other.language);
      if (url.searchParams.has("lang") || path !== url.pathname) {
        url.searchParams.delete("lang");
        url.pathname = path;
        router.replace(url.pathname + url.search + url.hash, { scroll: false });
      }
      router.refresh();
    } catch { /* No network: the page stays as it is. */ } finally { setSaving(false); }
  }

  return (
    <Button variant="secondary" size="small" className={className} lang={other.language} aria-label={other.label} disabled={saving} onClick={() => void change()}>
      <span className="sm:hidden" aria-hidden="true">{other.language.toUpperCase()}</span><span className="hidden sm:inline" aria-hidden="true">{other.name}</span>
    </Button>
  );
}
