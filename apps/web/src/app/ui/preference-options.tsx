import type { AppLanguage } from "@gigs/shared/api/contracts";

const CURRENCIES: Record<AppLanguage, Record<string, string>> = {
  fr: { EUR: "Euro", USD: "Dollar américain", GBP: "Livre sterling", CHF: "Franc suisse", CAD: "Dollar canadien" },
  en: { EUR: "Euro", USD: "US dollar", GBP: "Pound sterling", CHF: "Swiss franc", CAD: "Canadian dollar" },
};

export function LanguageOptions() {
  return <><option value="fr">Français</option><option value="en">English</option></>;
}

/** `only` limits the list to some codes. */
export function CurrencyOptions({ language, only }: { language: AppLanguage; only?: string[] }) {
  return <>{Object.entries(CURRENCIES[language]).filter(([code]) => !only || only.includes(code)).map(([code, name]) => <option key={code} value={code}>{name} ({code})</option>)}</>;
}
