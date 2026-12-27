"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BandStat } from "@gigs/shared/types/gig";
import { api, type VenueStat, type WebGigStats } from "../../../lib/api";
import { isUpcoming } from "../../../lib/format";
import Button from "../../ui/button";
import FirstGigs from "../../ui/first-gigs";
import GigPoster from "../../ui/gig-poster";
import Hero from "../../ui/hero";
import Icon from "../../ui/line-icon";
import NextGig from "../../ui/next-gig";
import Notice from "../../ui/notice";
import { StatTile } from "../../ui/panel";
import ShareStory from "../../ui/share-story";
import { useDashboard } from "../dashboard-shell";

const LATEST_GIGS = 3;

export default function HomeView() {
  const { gigs, version, t, account, openAccount, openCreate } = useDashboard();
  const [stats, setStats] = useState<WebGigStats | null>(null);
  const [topBand, setTopBand] = useState<BandStat>();
  const [topVenue, setTopVenue] = useState<VenueStat>();

  const seen = gigs.filter((gig) => !isUpcoming(gig.date));
  // Gigs are sorted from the newest: the next one is the last of the upcoming ones.
  const next = gigs.filter((gig) => isUpcoming(gig.date)).at(-1);

  useEffect(() => {
    let cancelled = false;
    // The tiles show a dash if this fails: the gigs themselves are already there.
    Promise.all([api.getGigStats(), api.getBandStats(0), api.getVenueStats(0)]).then(([gigStats, bands, venues]) => {
      if (cancelled) return;
      setStats(gigStats); setTopBand(bands.content[0]); setTopVenue(venues.content[0]);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [version]);

  const emailReminder = account && !account.email && (
    <Notice className="mb-5" action={<Button variant="secondary" size="small" className="shrink-0" onClick={openAccount}>{t.manageEmail}</Button>}>{t.emailReminder}</Notice>
  );

  if (gigs.length === 0) return <>
    {emailReminder}
    <section className="mx-auto max-w-3xl py-4 text-center sm:py-12">
      <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-pink-500 text-white shadow-xl shadow-indigo-950/60"><Icon name="ticket" className="size-8" /></span>
      <h1 className="mt-6 text-3xl font-black tracking-tight text-white">{t.welcome}</h1>
      <p className="mx-auto mb-7 mt-3 max-w-lg text-sm leading-7 text-slate-400">{t.welcomeText}</p>
      <FirstGigs />
    </section>
  </>;

  return (
    <>
      {emailReminder}
      <Hero title={t.greeting} subtitle={t.subtitle}>
        <div className="flex gap-3">
          <Button size="medium" className="flex-1 sm:flex-none" onClick={openCreate}>＋ {t.add}</Button>
          <ShareStory />
        </div>
      </Hero>
      <div className="grid gap-4 sm:gap-5">
        {next && <NextGig gig={next} />}
        {seen.length > 0 && <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon="calendar" tint="indigo" label={t.year} value={stats?.totalNumberOfGigsThisYear ?? "—"} />
            <StatTile icon="ticket" tint="amber" label={t.total} value={stats?.totalNumberOfGigs ?? "—"} />
            <StatTile icon="mic" tint="pink" label={t.topBand} value={topBand?.band ?? "—"} detail={topBand && `${topBand.count} ${t.times}`} />
            <StatTile icon="pin" tint="teal" label={t.topVenue} value={topVenue?.venue ?? "—"} detail={topVenue && `${topVenue.count} ${t.times}`} />
          </section>
          <section className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold text-white">{t.latestGigs}</h2><Link className="py-2 text-xs font-bold text-indigo-300 transition hover:text-white" href="/dashboard/gigs">{t.seeAll} →</Link></div>
            <div className="-mx-[15px] flex snap-x scroll-px-[15px] gap-3 overflow-x-auto px-[15px] pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
              {seen.slice(0, LATEST_GIGS).map((gig) => <GigPoster gig={gig} key={gig.id} />)}
            </div>
          </section>
        </>}
      </div>
    </>
  );
}
