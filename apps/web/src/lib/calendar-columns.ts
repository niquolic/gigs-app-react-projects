import type { AppLanguage } from "@gigs/shared/api/contracts";
import { localeOf } from "./format";

const DAY = 86_400_000;
/** A Monday, and the first day of a year. */
const START = Date.UTC(2024, 0, 1);

/** Columns of a chart, with the short name of each date under it. */
function columns(counts: number[], dateOf: (index: number) => number, part: "month" | "weekday", short: "narrow" | "short", language: AppLanguage) {
  const write = (index: number, style: "long" | "narrow" | "short") => new Intl.DateTimeFormat(localeOf(language), { [part]: style, timeZone: "UTC" }).format(dateOf(index));
  return counts.map((count, index) => {
    const name = write(index, "long");
    return { key: String(index), name: name[0].toLocaleUpperCase(localeOf(language)) + name.slice(1), tick: write(index, short), count };
  });
}

/** Twelve counts, from January. */
export const monthColumns = (counts: number[], language: AppLanguage) => columns(counts, (index) => Date.UTC(2024, index, 1), "month", "narrow", language);

/** Seven counts, from Monday. */
export const weekdayColumns = (counts: number[], language: AppLanguage) => columns(counts, (index) => START + index * DAY, "weekday", "short", language);
