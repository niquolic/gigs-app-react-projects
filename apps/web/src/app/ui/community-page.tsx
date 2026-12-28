import type { ReactNode } from "react";
import type { CommunityStats, ConcertSummary, Gig, Page } from "../../lib/api";
import { formatRating, isUpcoming } from "../../lib/format";
import { useDashboard } from "../(member)/dashboard-shell";
import Columns from "./columns";
import Container from "./container";
import Figures from "./figures";
import GigSummary from "./gig-summary";
import PageHeader from "./page-header";
import PagedList from "./paged-list";
import Section from "./section";

type CommunityPageProps = {
  title: string;
  subtitle?: string;
  stats: CommunityStats;
  /** Gigs of the user on this subject. */
  mine: Gig[];
  concerts: Page<ConcertSummary>;
  loadConcerts: (page: number) => Promise<Page<ConcertSummary>>;
  /** Shown beside the concerts. */
  aside?: ReactNode;
};

/** What the members did together, for an artist or a venue. */
export default function CommunityPage({ title, subtitle, stats, mine, concerts, loadConcerts, aside }: CommunityPageProps) {
  const { t, preferences: { language } } = useDashboard();
  const outOfFive = (rating: number) => `${formatRating(rating, language)} / 5`;
  const seen = mine.filter((gig) => !isUpcoming(gig.date));
  const ratings = seen.flatMap((gig) => gig.rating ?? []);

  return (
    <>
      <PageHeader look="artist" title={title} subtitle={subtitle} />
      <Container className="grid gap-12 pt-8 sm:gap-14 sm:pt-10">
        <Figures items={[
          { label: t.membersRating, value: stats.averageRating === null ? "–" : outOfFive(stats.averageRating), detail: `${stats.ratings} ${stats.ratings === 1 ? t.ratingCountOne : t.ratingCount}` },
          { label: t.membersWhoWent, value: stats.members },
          { label: t.membersGigs, value: stats.concerts },
          { label: t.yourGigs, value: seen.length, detail: ratings.length ? `${t.yourRating} : ${outOfFive(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length)}` : undefined },
        ]} />
        <Columns aside={aside}>
          <Section title={t.membersGigs}>
            {concerts.content.length === 0 ? <p>{t.noCommunityGigs}</p> : (
              <PagedList first={concerts} load={loadConcerts} labels={t}>{(items) => (
                <div className="grid gap-2.5">{items.map(({ averageRating, members, ...concert }) => (
                  <GigSummary key={JSON.stringify([concert.date, concert.venue, concert.city])} gig={{ ...concert, rating: averageRating }} language={language} labels={t} aside={<span className="type-print whitespace-nowrap text-sm">{members} {members === 1 ? t.memberCountOne : t.memberCount}</span>} />
                ))}</div>
              )}</PagedList>
            )}
          </Section>
        </Columns>
      </Container>
    </>
  );
}
