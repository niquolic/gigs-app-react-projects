import type { AppLanguage } from "@gigs/shared/api/contracts";

export const localeOf = (language: AppLanguage) => (language === "fr" ? "fr-FR" : "en-GB");

/** "1,99 £" rather than "1,99 £GB": a member only sees amounts in the currency they chose. */
export function formatMoney(value: number | string | null | undefined, currency: string, language: AppLanguage) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat(localeOf(language), { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 2 }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatRating(value: number, language: AppLanguage) {
  return new Intl.NumberFormat(localeOf(language), { maximumFractionDigits: 1 }).format(value);
}

/** Gig dates have no time: reading them in UTC keeps the same day in every browser time zone. */
export function formatGigDate(isoDate: string, language: AppLanguage, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(localeOf(language), { ...options, timeZone: "UTC" }).format(new Date(isoDate));
}

export const formatPercent = (share: number, language: AppLanguage) => new Intl.NumberFormat(localeOf(language), { style: "percent" }).format(share);

/** A precise moment, in the time zone of the reader, which is written with it. */
export function formatDateTime(instant: string, language: AppLanguage) {
  return new Intl.DateTimeFormat(localeOf(language), { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(new Date(instant));
}

/** Local calendar day, as YYYY-MM-DD, shifted by a number of days. */
export function isoDay(offset = 0) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}

/** A gig counts as seen on its own day, like in the backend statistics. */
export const isUpcoming = (isoDate: string) => isoDate.slice(0, 10) > isoDay();

/** "Venue, City", without the missing part. */
export const formatPlace = ({ venue, city }: { venue: string; city: string }) => [venue, city].filter(Boolean).join(", ");

/** "in 12 days" in three parts, so that the number can stand out. The number is empty for "tomorrow". */
export function countdownParts(isoDate: string, language: AppLanguage) {
  const days = Math.round((Date.parse(isoDate.slice(0, 10)) - Date.parse(isoDay())) / 86_400_000);
  const parts = new Intl.RelativeTimeFormat(localeOf(language), { numeric: "auto" }).formatToParts(days, "day");
  const position = parts.findIndex((part) => part.type !== "literal");
  const text = (from: number, to?: number) => parts.slice(from, to).map((part) => part.value).join("").trim();
  if (position < 0) return { before: text(0), number: "", after: "" };
  return { before: text(0, position), number: String(days), after: text(parts.findLastIndex((part) => part.type !== "literal") + 1) };
}
