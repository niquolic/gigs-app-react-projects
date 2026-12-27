import type { FeedGig, PublicGig } from "../../lib/api";
import { useDashboard } from "../(member)/dashboard-shell";
import AttendanceButton from "./attendance-button";
import GigSummary from "./gig-summary";

type GigListProps = {
  /** In a feed, each gig says whose it is. */
  gigs: (PublicGig | FeedGig)[];
  /** Without the "I was there" button, for the user's own gigs. */
  own?: boolean;
};

/** Gigs of other users. */
export default function GigList({ gigs, own = false }: GigListProps) {
  const { t, preferences: { language } } = useDashboard();
  return (
    <div className="-mt-2 [&>article:first-child]:border-t-0">
      {/* These gigs have no ID, and the list only grows at its end. */}
      {gigs.map((gig, index) => <GigSummary key={index} gig={gig} author={"login" in gig ? gig.login : undefined} language={language} labels={t} aside={own ? undefined : <AttendanceButton concert={gig} />} />)}
    </div>
  );
}
