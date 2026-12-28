"use client";

import { useEffect, useState } from "react";
import type { BandStat } from "@gigs/shared/types/gig";
import { api, type VenueStat, type WebGigStats } from "../../../lib/api";
import { countdownParts, isUpcoming } from "../../../lib/format";
import Button, { ButtonLink } from "../../ui/button";
import Container from "../../ui/container";
import FeaturedGig from "../../ui/featured-gig";
import Figures from "../../ui/figures";
import FirstGigs from "../../ui/first-gigs";
import GigRow from "../../ui/gig-row";
import Notice from "../../ui/notice";
import PageHeader from "../../ui/page-header";
import PremiumInvite from "../../ui/premium-invite";
import Section from "../../ui/section";
import ShareStory from "../../ui/share-story";
import { useDashboard } from "../dashboard-shell";

const LATEST_GIGS = 3;

export default function HomeView() {
  const { gigs, version, preferences: { language }, t, account, openAccount, openCreate } = useDashboard();
  const [stats, setStats] = useState<WebGigStats | null>(null);
  const [topBand, setTopBand] = useState<BandStat>();
  const [topVenue, setTopVenue] = useState<VenueStat>();

  const seen = gigs.filter((gig) => !isUpcoming(gig.date));
  // Gigs are sorted from the newest: the next one is the last of the upcoming ones.
  const next = gigs.filter((gig) => isUpcoming(gig.date)).at(-1);
  const featured = next ?? seen.at(0);
  const latest = seen.filter((gig) => gig !== featured).slice(0, LATEST_GIGS);

  useEffect(() => {
    let cancelled = false;
    // The figures show a dash if this fails: the gigs themselves are already there.
    Promise.all([api.getGigStats(), api.getBandStats(0), api.getVenueStats(0)]).then(([gigStats, bands, venues]) => {
      if (cancelled) return;
      setStats(gigStats); setTopBand(bands.content[0]); setTopVenue(venues.content[0]);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [version]);

  const emailReminder = account && !account.email && (
    <Notice action={<Button variant="secondary" size="small" className="shrink-0" onClick={openAccount}>{t.manageEmail}</Button>}>{t.emailReminder}</Notice>
  );

  if (!featured) return <>
    <PageHeader title={t.welcome} subtitle={t.welcomeText}><FirstGigs /></PageHeader>
    <Container className="grid gap-8 pt-8">{emailReminder}<PremiumInvite /></Container>
  </>;

  const countdown = next && countdownParts(next.date, language);

  return (
    <>
      <PageHeader
        title={countdown ? <>{t.nextGig} <span className="block">{[countdown.before, countdown.number, countdown.after].filter(Boolean).join(" ")}</span></> : t.greeting}
        action={<div className="flex flex-wrap gap-2.5"><Button size="large" onClick={openCreate}>{t.add}</Button><ShareStory /></div>}
        overlap
      ><FeaturedGig gig={featured} /></PageHeader>
      <Container className="grid gap-12 pt-6 sm:gap-14 sm:pt-8">
        {emailReminder}
        {seen.length > 0 && <Figures items={[
          { label: t.total, value: stats?.totalNumberOfGigs ?? "–" },
          { label: t.year, value: stats?.totalNumberOfGigsThisYear ?? "–" },
          { label: t.topBand, value: topBand?.band ?? "–", detail: topBand && `${topBand.count} ${t.times}` },
          { label: t.topVenue, value: topVenue?.venue ?? "–", detail: topVenue && `${topVenue.count} ${t.times}` },
        ]} />}
        <PremiumInvite />
        {latest.length > 0 && (
          <Section title={t.latestGigs} action={<ButtonLink variant="link" className="min-h-11" href="/dashboard/gigs">{t.seeAll}</ButtonLink>}>
            <div className="grid gap-2.5">{latest.map((gig) => <GigRow gig={gig} key={gig.id} />)}</div>
          </Section>
        )}
      </Container>
    </>
  );
}
