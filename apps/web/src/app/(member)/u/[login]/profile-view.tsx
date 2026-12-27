"use client";

import { useCallback, useMemo } from "react";
import { api } from "../../../../lib/api";
import { artistPath, venuePath } from "../../../../lib/community";
import { formatRating } from "../../../../lib/format";
import { ApiError } from "../../../../lib/request";
import { useLoaded } from "../../../../lib/use-loaded";
import { yearColumns } from "../../../../lib/year-columns";
import { useDashboard } from "../../dashboard-shell";
import Alert from "../../../ui/alert";
import ColumnChart from "../../../ui/column-chart";
import FollowButton from "../../../ui/follow-button";
import GigList from "../../../ui/gig-list";
import Hero from "../../../ui/hero";
import LoadStatus from "../../../ui/load-status";
import Panel, { StatTile } from "../../../ui/panel";
import PagedList from "../../../ui/paged-list";
import RankingList from "../../../ui/ranking-list";

/** Profile of a user, as the other users see it: also what its owner gets. */
export default function ProfileView({ login }: { login: string }) {
  const { version, account, preferences: { language }, t } = useDashboard();
  // The owner can change their gigs and their settings from this page.
  const shown = useMemo(() => ({ version, account }), [version, account]);
  const { data: profile, error, revision, reload, setData } = useLoaded(useCallback(() => api.getPublicProfile(login), [login]), shown);

  if (error instanceof ApiError && error.status === 404) return <Alert>{t.profileMissing}</Alert>;
  if (!profile) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;

  return (
    <>
      <Hero title={profile.login} subtitle={t.profileSubtitle}>
        <div className="flex flex-wrap items-center gap-4">
          {!profile.own && <FollowButton size="medium" login={profile.login} followed={profile.followed} onChange={(followed) => setData({ ...profile, followed, followers: profile.followers + (followed ? 1 : -1) })} labels={t} />}
          <span className="text-sm font-semibold text-slate-200">{profile.followers} {profile.followers === 1 ? t.followerCountOne : t.followerCount}</span>
        </div>
      </Hero>
      <div className="grid gap-4 sm:gap-5">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile icon="ticket" tint="amber" label={t.total} value={profile.totalGigs} />
          <StatTile icon="calendar" tint="indigo" label={t.year} value={profile.gigsThisYear} />
          <StatTile icon="mic" tint="pink" label={t.bandsSeen} value={profile.totalBands} />
          <StatTile icon="star" tint="teal" label={t.averageRating} value={profile.averageRating === null ? "—" : `${formatRating(profile.averageRating, language)} / 5`} />
        </section>
        {profile.upcoming.length > 0 && <Panel title={t.upcomingGigs}><GigList gigs={profile.upcoming} own={profile.own} /></Panel>}
        {profile.totalGigs === 0 ? <p className="text-sm text-slate-400">{t.noPublicGigs}</p> : <>
          <Panel title={t.perYear}><ColumnChart title={t.perYear} columns={yearColumns(profile.gigsPerYear)} format={(count) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`} /></Panel>
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            <Panel title={t.bands}><RankingList entries={profile.topBands.map(({ band, count }) => ({ key: band, name: band, count, href: artistPath(band) }))} /></Panel>
            <Panel title={t.venues}><RankingList entries={profile.topVenues.map(({ venue, city, count }) => ({ key: JSON.stringify([venue, city]), name: venue, detail: city, count, href: city ? venuePath({ venue, city }) : undefined }))} /></Panel>
          </div>
          <Panel title={t.pastGigs}><PagedList key={revision} first={profile.gigs} load={(page) => api.getPublicGigs(profile.login, page)} labels={t}>{(gigs) => <GigList gigs={gigs} own={profile.own} />}</PagedList></Panel>
        </>}
      </div>
    </>
  );
}
