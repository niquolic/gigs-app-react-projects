"use client";

import { api, type Insights } from "../../../../lib/api";
import { monthColumns, weekdayColumns } from "../../../../lib/calendar-columns";
import { artistPath } from "../../../../lib/community";
import { formatMoney, formatRating, isUpcoming } from "../../../../lib/format";
import { yearColumns } from "../../../../lib/year-columns";
import ColumnChart from "../../../ui/column-chart";
import Container from "../../../ui/container";
import Figures from "../../../ui/figures";
import FirstGigs from "../../../ui/first-gigs";
import GigSummary from "../../../ui/gig-summary";
import PageHeader from "../../../ui/page-header";
import PremiumPage from "../../../ui/premium-page";
import RankingList from "../../../ui/ranking-list";
import Section from "../../../ui/section";
import { useDashboard } from "../../dashboard-shell";

export default function InsightsView() {
  const { gigs, t } = useDashboard();
  if (gigs.every((gig) => isUpcoming(gig.date))) return <PageHeader title={t.insightsTitle} subtitle={t.noStats}>{gigs.length === 0 && <FirstGigs />}</PageHeader>;
  return <PremiumPage title={t.insightsTitle} load={api.getInsights}>{(insights) => <InsightsContent insights={insights} />}</PremiumPage>;
}

function InsightsContent({ insights }: { insights: Insights }) {
  const { preferences: { language, currency }, t } = useDashboard();
  const { averagePrice, bestRatedBands, longestMonthStreak, months, mostExpensiveGig, newBandsPerYear, spendingPerYear, topCities, weekdays } = insights;
  const money = (amount: number) => formatMoney(amount, currency, language);
  const formatCount = (count: number) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`;

  return (
    <>
      <PageHeader title={t.insightsTitle} subtitle={t.insightsSubtitle}>
        <h2 className="type-title mb-3 text-2xl">{t.perMonthChart}</h2>
        <ColumnChart tall title={t.perMonthChart} columns={monthColumns(months, language)} format={formatCount} />
      </PageHeader>
      <Container className="grid gap-12 pt-8 sm:gap-16 sm:pt-10">
        <Figures items={[
          { label: t.monthStreak, value: longestMonthStreak },
          { label: t.averagePrice, value: averagePrice === null ? "–" : money(averagePrice) },
          { label: t.mostExpensive, value: mostExpensiveGig ? money(mostExpensiveGig.price) : "–" },
        ]} />
        <div className="grid items-start gap-12 md:grid-cols-2 md:gap-14">
          <Section size="small" title={t.perWeekday}><div className="[--bar:var(--mint)]"><ColumnChart title={t.perWeekday} columns={weekdayColumns(weekdays, language)} format={formatCount} /></div></Section>
          <Section size="small" title={t.newBandsPerYear}><div className="[--bar:var(--pink)]"><ColumnChart title={t.newBandsPerYear} columns={yearColumns(newBandsPerYear)} format={(count) => `${count} ${count === 1 ? t.newBandCountOne : t.newBandCount}`} /></div></Section>
          <Section size="small" title={t.bestRatedBands}>
            {bestRatedBands.length === 0 ? <p>{t.noRatings}</p> : <RankingList entries={bestRatedBands.map(({ band, average, count }) => ({ key: band, name: band, detail: formatCount(count), count: formatRating(average, language), href: artistPath(band) }))} />}
          </Section>
          <Section size="small" title={t.topCities}><RankingList entries={topCities.map(({ city, country, count }) => ({ key: JSON.stringify([city, country]), name: city, detail: country ?? undefined, count }))} /></Section>
        </div>
        <Section size="small" title={t.spendingPerYear}><div className="[--bar:var(--yellow)]"><ColumnChart title={t.spendingPerYear} columns={yearColumns(spendingPerYear.map(({ year, total }) => ({ year, count: total })))} format={money} /></div></Section>
        {mostExpensiveGig && <Section size="small" title={t.mostExpensive}><GigSummary year gig={mostExpensiveGig.gig} language={language} labels={t} aside={<span className="type-print text-sm">{money(mostExpensiveGig.price)}</span>} /></Section>}
      </Container>
    </>
  );
}
