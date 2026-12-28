"use client";

import { useCallback, useState } from "react";
import { api, type Recap } from "../../../../lib/api";
import { monthColumns } from "../../../../lib/calendar-columns";
import { artistPath } from "../../../../lib/community";
import { formatMoney, formatRating, isUpcoming } from "../../../../lib/format";
import Barcode from "../../../ui/barcode";
import ColumnChart from "../../../ui/column-chart";
import Container from "../../../ui/container";
import FeatureTicket from "../../../ui/feature-ticket";
import Figures from "../../../ui/figures";
import FirstGigs from "../../../ui/first-gigs";
import GigSummary from "../../../ui/gig-summary";
import PageHeader from "../../../ui/page-header";
import PremiumPage from "../../../ui/premium-page";
import RankingList from "../../../ui/ranking-list";
import Section from "../../../ui/section";
import { LabelledSelect } from "../../../ui/select";
import ShareStory from "../../../ui/share-story";
import { useDashboard } from "../../dashboard-shell";

export default function RecapView() {
  const { gigs, t } = useDashboard();
  // Gigs are sorted from the newest: so are the years.
  const years = [...new Set(gigs.filter((gig) => !isUpcoming(gig.date)).map((gig) => Number(gig.date.slice(0, 4))))];
  const [chosen, setChosen] = useState<number | null>(null);
  // The chosen year can lose its last gig.
  const year = chosen !== null && years.includes(chosen) ? chosen : years.at(0);
  const load = useCallback(() => api.getRecap(year ?? 0), [year]);

  if (year === undefined) return <PageHeader title={t.recapCard} subtitle={t.noStats}>{gigs.length === 0 && <FirstGigs />}</PageHeader>;
  return <PremiumPage title={`${t.recapTitle} ${year}`} load={load}>{(recap) => <RecapContent recap={recap} years={years} onYearChange={setChosen} />}</PremiumPage>;
}

function RecapContent({ recap, years, onYearChange }: { recap: Recap; years: number[]; onYearChange: (year: number) => void }) {
  const { preferences: { language, currency }, t } = useDashboard();
  const { bestGig, complete, firstGig, lastGig, months, newBands, previousYearGigs, topBands, topVenue, totals, year } = recap;
  const loadStory = useCallback(async () => ({ title: `${t.recapStory} ${year}`, totalGigs: totals.gigs, topBands, topVenue: topVenue ?? undefined }), [t, year, totals, topBands, topVenue]);
  const difference = totals.gigs - previousYearGigs;
  const comparison = difference === 0 ? t.sameAsLastYear : `${Math.abs(difference)} ${difference > 0 ? t.moreThan : t.lessThan}`;
  const highlights = [{ title: t.bestGig, gig: bestGig }, { title: t.firstGigOfYear, gig: firstGig }, { title: t.lastGigOfYear, gig: totals.gigs > 1 ? lastGig : null }];

  return (
    <>
      <PageHeader overlap title={`${t.recapTitle} ${year}`} subtitle={!complete && t.recapOngoing} action={<div className="flex flex-wrap items-end gap-2.5">
        {years.length > 1 && <LabelledSelect className="w-32" label={t.recapYear} value={year} onChange={(event) => onYearChange(Number(event.target.value))}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</LabelledSelect>}
        <ShareStory loadContent={loadStory} />
      </div>}>
        <FeatureTicket tilted tone="yellow" stub={<><p className="font-bold leading-snug">{previousYearGigs > 0 && `${comparison} ${year - 1}`}</p><Barcode className="h-12 max-md:max-w-32" /></>}>
          <p className="type-title text-[clamp(5rem,16vw,12rem)] leading-[.85]!">{totals.gigs}</p>
          <h2 className="type-title text-3xl sm:text-4xl">{totals.gigs === 1 ? t.storyGig : t.storyGigs}</h2>
        </FeatureTicket>
      </PageHeader>
      <Container className="grid gap-12 pt-8 sm:gap-16 sm:pt-10">
        <Figures rows items={[
          { label: t.bandsSeen, value: totals.bands },
          { label: t.newBands, value: newBands },
          { label: t.venuesSeen, value: totals.venues },
          { label: t.citiesSeen, value: totals.cities },
          { label: t.countriesSeen, value: totals.countries },
          { label: t.yearSpending, value: formatMoney(totals.spent, currency, language) },
          { label: t.averageRating, value: totals.averageRating === null ? "–" : formatRating(totals.averageRating, language) },
          { label: t.topVenue, value: topVenue?.venue ?? "–", detail: topVenue ? `${topVenue.count} ${t.times}` : undefined },
        ]} />
        <Section title={t.bands}><RankingList large entries={topBands.map(({ band, count }) => ({ key: band, name: band, count, href: artistPath(band) }))} /></Section>
        <Section size="small" title={t.perMonthChart}><div className="[--bar:var(--mint)]"><ColumnChart title={t.perMonthChart} columns={monthColumns(months, language)} format={(count) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`} /></div></Section>
        {highlights.map(({ title, gig }) => gig && <Section size="small" title={title} key={title}><GigSummary gig={gig} language={language} labels={t} /></Section>)}
      </Container>
    </>
  );
}
