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
import Columns from "../../../ui/columns";
import Container from "../../../ui/container";
import Figures from "../../../ui/figures";
import FollowButton from "../../../ui/follow-button";
import GigList from "../../../ui/gig-list";
import LoadStatus from "../../../ui/load-status";
import PageHeader from "../../../ui/page-header";
import PagedList from "../../../ui/paged-list";
import RankingList from "../../../ui/ranking-list";
import Section from "../../../ui/section";
import SupportBadge from "../../../ui/support-badge";

/** Profile of a user, as the other users see it: also what its owner gets. */
export default function ProfileView({ login }: { login: string }) {
  const { version, account, preferences: { language }, t } = useDashboard();
  // The owner can change their gigs and their settings from this page.
  const shown = useMemo(() => ({ version, account }), [version, account]);
  const { data: profile, error, revision, reload, setData } = useLoaded(useCallback(() => api.getPublicProfile(login), [login]), shown);

  if (error instanceof ApiError && error.status === 404) return <Container className="pt-8"><Alert>{t.profileMissing}</Alert></Container>;
  if (!profile) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;

  return (
    <>
      <PageHeader
        look="member" title={profile.login}
        subtitle={<>{profile.supporter && <span className="mb-3.5 block"><SupportBadge labels={t} /></span>}{t.profileSubtitle}<span className="mt-1 block font-bold">{profile.followers} {profile.followers === 1 ? t.followerCountOne : t.followerCount}</span></>}
        action={!profile.own && <FollowButton size="large" login={profile.login} followed={profile.followed} onChange={(followed) => setData({ ...profile, followed, followers: profile.followers + (followed ? 1 : -1) })} labels={t} />}
      />
      <Container className="grid gap-12 pt-8 sm:gap-14 sm:pt-10">
        <Figures items={[
          { label: t.total, value: profile.totalGigs },
          { label: t.year, value: profile.gigsThisYear },
          { label: t.bandsSeen, value: profile.totalBands },
          { label: t.averageRating, value: profile.averageRating === null ? "–" : `${formatRating(profile.averageRating, language)} / 5` },
        ]} />
        <Columns aside={profile.totalGigs > 0 && <>
          <Section title={t.perYear} size="small"><div className="[--bar:var(--pink)]"><ColumnChart title={t.perYear} columns={yearColumns(profile.gigsPerYear)} format={(count) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`} /></div></Section>
          <Section title={t.bands} size="small"><RankingList entries={profile.topBands.map(({ band, count }) => ({ key: band, name: band, count, href: artistPath(band) }))} /></Section>
          <Section title={t.venues} size="small"><RankingList entries={profile.topVenues.map(({ venue, city, count }) => ({ key: JSON.stringify([venue, city]), name: venue, detail: city, count, href: city ? venuePath({ venue, city }) : undefined }))} /></Section>
        </>}>
          {profile.upcoming.length > 0 && <Section title={t.upcomingGigs}><GigList gigs={profile.upcoming} own={profile.own} /></Section>}
          {profile.totalGigs === 0 ? <p className="text-lg">{t.noPublicGigs}</p>
            : <Section title={t.pastGigs}><PagedList key={revision} first={profile.gigs} load={(page) => api.getPublicGigs(profile.login, page)} labels={t}>{(gigs) => <GigList gigs={gigs} own={profile.own} />}</PagedList></Section>}
        </Columns>
      </Container>
    </>
  );
}
