"use client";

import { api } from "../../../../lib/api";
import { useLoaded } from "../../../../lib/use-loaded";
import GigList from "../../../ui/gig-list";
import LoadStatus from "../../../ui/load-status";
import MemberList from "../../../ui/member-list";
import MemberSearch from "../../../ui/member-search";
import PagedList from "../../../ui/paged-list";
import Panel, { PageTitle } from "../../../ui/panel";
import PrivateProfileNotice from "../../../ui/private-profile-notice";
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
      <PageTitle title={t.feedTitle} subtitle={t.feedSubtitle} />
      <PrivateProfileNotice className="mb-4 sm:mb-5" />
      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <Panel title={t.findMember} className="lg:col-start-2"><MemberSearch version={revision} onFollowChange={refresh} labels={t} /></Panel>
        <div className="grid min-w-0 gap-4 sm:gap-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {!data ? <LoadStatus failed={error !== null} onRetry={refresh} labels={t} /> : <>
            {data.upcoming.length > 0 && <Panel title={t.upcomingGigs}><GigList gigs={data.upcoming} /></Panel>}
            <Panel title={t.latestGigs}>
              {data.gigs.content.length === 0
                ? <p className="text-sm leading-6 text-slate-400">{data.follows.following.length ? t.noFollowedGigs : t.emptyFeed}</p>
                : <PagedList key={revision} first={data.gigs} load={api.getFeed} labels={t}>{(gigs) => <GigList gigs={gigs} />}</PagedList>}
            </Panel>
          </>}
        </div>
        {data && <div className="grid min-w-0 gap-4 sm:gap-5 lg:col-start-2">
          {data.follows.following.length > 0 && <Panel title={t.following}><MemberList members={data.follows.following} onFollowChange={refresh} labels={t} /></Panel>}
          {data.follows.followerCount > 0 && <Panel title={`${t.followers} (${data.follows.followerCount})`}>
            <MemberList members={data.follows.followers} onFollowChange={refresh} labels={t} />
            {data.follows.followerCount > data.follows.followers.length && <p className="pt-2 text-xs leading-5 text-slate-400">{t.hiddenFollowers}</p>}
          </Panel>}
        </div>}
      </div>
    </>
  );
}
