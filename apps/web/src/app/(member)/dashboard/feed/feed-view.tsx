"use client";

import { api } from "../../../../lib/api";
import { useLoaded } from "../../../../lib/use-loaded";
import Columns from "../../../ui/columns";
import Container from "../../../ui/container";
import GigList from "../../../ui/gig-list";
import LoadStatus from "../../../ui/load-status";
import MemberList from "../../../ui/member-list";
import MemberSearch from "../../../ui/member-search";
import PageHeader from "../../../ui/page-header";
import PagedList from "../../../ui/paged-list";
import PrivateProfileNotice from "../../../ui/private-profile-notice";
import Section from "../../../ui/section";
import { useDashboard } from "../../dashboard-shell";

const loadFeed = async () => {
  const [follows, upcoming, gigs] = await Promise.all([api.getFollows(), api.getUpcomingFeed(), api.getFeed(0)]);
  return { follows, upcoming, gigs };
};

export default function FeedView() {
  const { t } = useDashboard();
  const { data, error, revision, reload } = useLoaded(loadFeed);
  const refresh = () => void reload();

  return (
    <>
      <PageHeader title={t.feedTitle} subtitle={t.feedSubtitle} />
      <Container className="grid gap-10 pt-8 sm:pt-11">
        <PrivateProfileNotice />
        <Columns aside={<>
          <Section title={t.findMember} size="small"><MemberSearch version={revision} onFollowChange={refresh} labels={t} /></Section>
          {data && data.follows.following.length > 0 && <Section title={t.following} size="small"><MemberList members={data.follows.following} onFollowChange={refresh} labels={t} /></Section>}
          {data && data.follows.followerCount > 0 && <Section title={`${t.followers} (${data.follows.followerCount})`} size="small">
            <MemberList members={data.follows.followers} onFollowChange={refresh} labels={t} />
            {data.follows.followerCount > data.follows.followers.length && <p className="pt-3 text-sm leading-snug text-soft">{t.hiddenFollowers}</p>}
          </Section>}
        </>}>
          {!data ? <LoadStatus failed={error !== null} onRetry={refresh} labels={t} /> : <>
            {data.upcoming.length > 0 && <Section title={t.upcomingGigs}><GigList gigs={data.upcoming} /></Section>}
            <Section title={t.latestGigs}>
              {data.gigs.content.length === 0
                ? <p className="text-lg leading-snug">{data.follows.following.length ? t.noFollowedGigs : t.emptyFeed}</p>
                : <PagedList key={revision} first={data.gigs} load={api.getFeed} labels={t}>{(gigs) => <GigList gigs={gigs} />}</PagedList>}
            </Section>
          </>}
        </Columns>
      </Container>
    </>
  );
}
