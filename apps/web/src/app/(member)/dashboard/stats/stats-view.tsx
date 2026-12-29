"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type RatingStats, type WebGigStats, type YearStat } from "../../../../lib/api";
import { artistPath, venuePath } from "../../../../lib/community";
import { formatMoney, formatRating, isUpcoming } from "../../../../lib/format";
import { TONES } from "../../../../lib/tones";
import { yearColumns } from "../../../../lib/year-columns";
import Alert from "../../../ui/alert";
import ChoiceCard from "../../../ui/choice-card";
import ColumnChart from "../../../ui/column-chart";
import Container from "../../../ui/container";
import Figures from "../../../ui/figures";
import FirstGigs from "../../../ui/first-gigs";
import PageHeader from "../../../ui/page-header";
import Ranking, { toRanking } from "../../../ui/ranking";
import Section from "../../../ui/section";
import ShareStory from "../../../ui/share-story";
import { useDashboard } from "../../dashboard-shell";

// Defined once, outside the component: a new function would make the ranking reload.
const loadBands = async (page: number) => toRanking(await api.getBandStats(page), (item) => ({ key: item.band, name: item.band, count: item.count, href: artistPath(item.band) }));
const loadCountries = async (page: number) => toRanking(await api.getCountryRanking(page), (item) => ({ key: item.country, name: item.country, count: item.count }));
const loadVenues = async (page: number) => toRanking(await api.getVenueStats(page), (item) => ({ key: JSON.stringify([item.venue, item.city]), name: item.venue, detail: item.city, count: item.count, href: item.city ? venuePath(item) : undefined }));
const loadYears = async (page: number) => toRanking(await api.getYearStats(page), (item) => ({ key: String(item.year), name: String(item.year), count: item.count }));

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

  if (gigs.every((gig) => isUpcoming(gig.date))) return <PageHeader title={t.statsTitle} subtitle={t.noStats}>{gigs.length === 0 && <FirstGigs />}</PageHeader>;

  return (
    <>
      <PageHeader title={t.statsTitle} subtitle={t.statsSubtitle} action={<ShareStory />}>
        {years.length > 0 && <ColumnChart tall title={t.perYear} columns={yearColumns(years)} format={formatCount} />}
      </PageHeader>
      <Container className="grid gap-12 pt-8 sm:gap-16 sm:pt-10">
        {failed && <Alert retry={{ label: t.retry, onClick: () => void load() }}>{t.error}</Alert>}
        {stats && <Figures items={[
          { label: t.total, value: stats.totalNumberOfGigs },
          { label: t.year, value: stats.totalNumberOfGigsThisYear },
          { label: t.bandsSeen, value: stats.totalNumberOfBands ?? "–" },
          { label: t.spent, value: formatMoney(stats.totalPrice, currency, language) },
          { label: t.spentYear, value: formatMoney(stats.priceThisYear, currency, language) },
        ]} />}
        {/* The key reloads the rankings from their first page when the gigs change. */}
        <Ranking large key={`bands-${version}`} title={t.bands} load={loadBands} labels={t} />
        <div className="grid items-start gap-12 md:grid-cols-2 md:gap-14">
          <Ranking key={`venues-${version}`} title={t.venues} load={loadVenues} labels={t} />
          <div className="grid gap-12">
            {ratings && <Section size="small" title={t.ratings} action={ratings.average !== null && <span><strong className="type-title text-xl">{formatRating(ratings.average, language)}</strong> {t.average}</span>}>
              {ratings.count === 0 ? <p>{t.noRatings}</p> : <div className="[--bar:var(--mint)]"><ColumnChart title={t.ratings} format={formatCount} columns={Array.from({ length: 10 }, (_, index) => {
                const rating = (index + 1) / 2;
                return { key: String(rating), name: `${formatRating(rating, language)} / 5`, tick: Number.isInteger(rating) ? String(rating) : "", count: ratingCounts.get(rating) ?? 0 };
              })} /></div>}
            </Section>}
            <Ranking key={`countries-${version}`} title={t.countries} load={loadCountries} labels={t} />
          </div>
          <Ranking key={`years-${version}`} title={t.years} load={loadYears} labels={t} />
        </div>
        <Section title={t.goFurther}>
          <div className="grid gap-3.5 md:grid-cols-3">
            <ChoiceCard look={TONES.yellow} icon="calendar" title={t.recapCard} text={t.recapCardText} action={t.seeRecap} href="/dashboard/recap" />
            <ChoiceCard look={TONES.pink} icon="chart" title={t.insightsTitle} text={t.insightsCardText} action={t.seeInsights} href="/dashboard/insights" />
            <ChoiceCard look={TONES.sky} icon="pin" title={t.mapCard} text={t.mapCardText} action={t.seeMap} href="/dashboard/map" />
          </div>
        </Section>
      </Container>
    </>
  );
}
