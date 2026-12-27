import type { ReactNode } from "react";
import type { CommunityStats, ConcertSummary, Gig, Page } from "../../lib/api";
import { formatRating, isUpcoming } from "../../lib/format";
import { useDashboard } from "../(member)/dashboard-shell";
import GigSummary from "./gig-summary";
import PagedList from "./paged-list";
import Panel, { PageTitle, StatTile } from "./panel";

type CommunityPageProps = {
  title: string;
  subtitle?: string;
  stats: CommunityStats;
  /** Gigs of the user on this subject. */
  mine: Gig[];
  concerts: Page<ConcertSummary>;
  loadConcerts: (page: number) => Promise<Page<ConcertSummary>>;
  children?: ReactNode;
};

/** What the members did together, for an artist or a venue. */
export default function CommunityPage({ title, subtitle, stats, mine, concerts, loadConcerts, children }: CommunityPageProps) {
  const { t, preferences: { language } } = useDashboard();
  const outOfFive = (rating: number) => `${formatRating(rating, language)} / 5`;
  const seen = mine.filter((gig) => !isUpcoming(gig.date));
  const ratings = seen.flatMap((gig) => gig.rating ?? []);

  return (
    <>
      <PageTitle title={title} subtitle={subtitle} />
      <div className="grid gap-4 sm:gap-5">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile icon="star" tint="teal" label={t.membersRating} value={stats.averageRating === null ? "—" : outOfFive(stats.averageRating)} detail={`${stats.ratings} ${stats.ratings === 1 ? t.ratingCountOne : t.ratingCount}`} />
          <StatTile icon="users" tint="pink" label={t.membersWhoWent} value={stats.members} />
          <StatTile icon="ticket" tint="amber" label={t.membersGigs} value={stats.concerts} />
          <StatTile icon="mic" tint="indigo" label={t.yourGigs} value={seen.length} detail={ratings.length ? `${t.yourRating} : ${outOfFive(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length)}` : undefined} />
        </section>
        {children}
        <Panel title={t.membersGigs}>
          {concerts.content.length === 0 ? <p className="text-sm leading-6 text-slate-400">{t.noCommunityGigs}</p> : (
            <PagedList first={concerts} load={loadConcerts} labels={t}>{(items) => (
              <div className="-mt-2 [&>article:first-child]:border-t-0">{items.map(({ averageRating, members, ...concert }) => (
                <GigSummary key={JSON.stringify([concert.date, concert.venue, concert.city])} gig={{ ...concert, rating: averageRating }} language={language} labels={t} aside={<span className="whitespace-nowrap text-xs text-slate-400">{members} {members === 1 ? t.memberCountOne : t.memberCount}</span>} />
              ))}</div>
            )}</PagedList>
          )}
        </Panel>
      </div>
    </>
  );
}
