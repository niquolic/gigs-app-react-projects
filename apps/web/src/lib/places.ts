import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Place } from "./api";
import { localeOf } from "./format";
import { normalize } from "./text";

export const countryName = (code: string, language: AppLanguage) => new Intl.DisplayNames([localeOf(language)], { type: "region" }).of(code) ?? code;

/** What tells a city from the others of the same name: "Gard, France". */
export const placeDetail = ({ name, region, countryCode }: Place, language: AppLanguage) =>
  [region && normalize(region) !== normalize(name) ? region : "", countryName(countryCode, language)].filter(Boolean).join(", ");

export const formatDistance = (kilometres: number, language: AppLanguage) => `${new Intl.NumberFormat(localeOf(language)).format(kilometres)}\u00a0km`;

/** Length of the equator. */
const EARTH_KM = 40_075;
/** Null under one full turn. */
export const earthTours = (kilometres: number, language: AppLanguage) =>
  (kilometres < EARTH_KM ? null : new Intl.NumberFormat(localeOf(language), { maximumFractionDigits: 1 }).format(kilometres / EARTH_KM));
