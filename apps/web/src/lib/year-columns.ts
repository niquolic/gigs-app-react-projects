import type { YearStat } from "./api";

/** Adds the years without gigs, so that the time axis has no hole. */
export function yearColumns(years: YearStat[]) {
  if (years.length === 0) return [];
  const counts = new Map(years.map((item) => [item.year, item.count]));
  const first = years[0].year;
  const last = years[years.length - 1].year;
  const step = Math.ceil((last - first + 1) / 6);
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const year = first + index;
    return { key: String(year), name: String(year), tick: (last - year) % step === 0 ? String(year) : "", count: counts.get(year) ?? 0 };
  });
}
