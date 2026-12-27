"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type RatingStats, type WebGigStats, type YearStat } from "../../../lib/api";
import { formatMoney, formatRating, isUpcoming } from "../../../lib/format";
import Alert from "../../ui/alert";
import ColumnChart from "../../ui/column-chart";
import FirstGigs from "../../ui/first-gigs";
import Panel, { PageTitle, StatTile } from "../../ui/panel";
import Ranking, { toRanking } from "../../ui/ranking";
import { useDashboard } from "../dashboard-shell";

// Defined once, outside the component: a new function would make the ranking reload.
const loadBands = async (page: number) => toRanking(await api.getBandStats(page), (item) => ({ key: item.band, name: item.band, count: item.count }));
const loadCountries = async (page: number) => toRanking(await api.getCountryRanking(page), (item) => ({ key: item.country, name: item.country, count: item.count }));
const loadVenues = async (page: number) => toRanking(await api.getVenueStats(page), (item) => ({ key: JSON.stringify([item.venue, item.city]), name: item.venue, detail: item.city, count: item.count }));
const loadYears = async (page: number) => toRanking(await api.getYearStats(page), (item) => ({ key: String(item.year), name: String(item.year), count: item.count }));

/** Adds the years without gigs, so that the time axis has no hole. */
function yearColumns(years: YearStat[]) {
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

export default function StatsView() {
  const { gigs, version, preferences: { language, currency }, t } = useDashboard();
  const [stats, setStats] = useState<WebGigStats | null>(null);
  const [years, setYears] = useState<YearStat[]>([]);
  const [ratings, setRatings] = useState<RatingStats | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [gigStats, perYear, ratingStats] = await Promise.all([api.getGigStats(), api.getGigsPerYear(), api.getRatingStats()]);
      setStats(gigStats); setYears(perYear); setRatings(ratingStats);
    } catch { setFailed(true); }
  }, []);

  useEffect(() => { void load(); }, [load, version]);

  const formatCount = (count: number) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`;
  const ratingCounts = new Map(ratings?.distribution.map((item) => [item.rating, item.count]));

  if (gigs.every((gig) => isUpcoming(gig.date))) return <><PageTitle title={t.statsTitle} /><p className="mb-4 text-sm leading-6 text-slate-400">{t.noStats}</p>{gigs.length === 0 && <FirstGigs />}</>;

  return (
    <>
      <PageTitle title={t.statsTitle} subtitle={t.statsSubtitle} />
      {failed && <Alert className="mb-5" retry={{ label: t.retry, onClick: () => void load() }}>{t.error}</Alert>}
      {stats && <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5 [&>:nth-child(3)]:col-span-2 lg:[&>:nth-child(3)]:col-span-1">
        <StatTile label={t.total} value={stats.totalNumberOfGigs} />
        <StatTile label={t.year} value={stats.totalNumberOfGigsThisYear} />
        <StatTile label={t.bandsSeen} value={stats.totalNumberOfBands ?? "—"} />
        <StatTile label={t.spent} value={formatMoney(stats.totalPrice, currency, language)} />
        <StatTile label={t.spentYear} value={formatMoney(stats.priceThisYear, currency, language)} />
      </section>}
      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {years.length > 0 && <Panel title={t.perYear}><ColumnChart title={t.perYear} columns={yearColumns(years)} format={formatCount} /></Panel>}
        {ratings && <Panel title={t.ratings} action={ratings.average !== null && <span className="text-sm text-slate-400"><strong className="text-lg font-bold text-white">{formatRating(ratings.average, language)}</strong> ★ {t.average}</span>}>
          {ratings.count === 0 ? <p className="text-sm text-slate-400">{t.noRatings}</p> : <ColumnChart title={t.ratings} format={formatCount} columns={Array.from({ length: 10 }, (_, index) => {
            const rating = (index + 1) / 2;
            return { key: String(rating), name: `${formatRating(rating, language)} ★`, tick: Number.isInteger(rating) ? `${rating} ★` : "", count: ratingCounts.get(rating) ?? 0 };
          })} />}
        </Panel>}
        {/* The key reloads the rankings from their first page when the gigs change. */}
        <Ranking key={`bands-${version}`} title={t.bands} load={loadBands} labels={t} />
        <Ranking key={`countries-${version}`} title={t.countries} load={loadCountries} labels={t} />
        <Ranking key={`venues-${version}`} title={t.venues} load={loadVenues} labels={t} />
        <Ranking key={`years-${version}`} title={t.years} load={loadYears} labels={t} />
      </div>
    </>
  );
}
