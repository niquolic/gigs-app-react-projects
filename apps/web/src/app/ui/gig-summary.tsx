import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { PublicGig } from "../../lib/api";
import { artistPath, concertPath, venuePath } from "../../lib/community";
import { formatPlace, isUpcoming } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import { profilePath } from "../../lib/return-path";
import { toneOf } from "../../lib/tones";
import RatingStars from "./rating-stars";
import Ticket from "./ticket";
import TicketDate from "./ticket-date";

type GigSummaryProps = {
  gig: PublicGig;
  author?: string;
  language: AppLanguage;
  labels: Messages;
  aside?: ReactNode;
  /** The year is left out where the list already says it. */
  year?: boolean;
};

const LINK = "hover:underline";

/** One gig of a list, as a ticket: date, artists, place, rating and review. `aside` holds what can be done with it. */
export default function GigSummary({ gig, author, language, labels, aside, year }: GigSummaryProps) {
  const upcoming = isUpcoming(gig.date);
  // Some old gigs have no venue or no city: they cannot be recognised in the gigs of other people.
  const located = Boolean(gig.venue && gig.city);
  const [headliner = "", ...others] = gig.bands;

  return (
    <Ticket tone={toneOf(headliner)} stub={<TicketDate date={gig.date} language={language} year={year} />}>
      <div className="flex min-w-0 flex-col gap-x-6 gap-y-2.5 px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0 flex-1">
          {author && <Link className={`type-title mb-1.5 inline-block max-w-full truncate py-1 text-xl ${LINK}`} href={profilePath(author)}>{author}</Link>}
          <h3 className="type-poster wrap-break-word text-[2rem]">{headliner ? <Link className={LINK} href={artistPath(headliner)}>{headliner}</Link> : labels.untitledGig}</h3>
          {others.length > 0 && <p className="type-print mt-1.5 wrap-break-word text-sm">{labels.with} {others.map((band, index) => <Fragment key={band}>{index > 0 && ", "}<Link className={LINK} href={artistPath(band)}>{band}</Link></Fragment>)}</p>}
          <p className="type-print mt-1 wrap-break-word text-sm">{located ? <Link className={LINK} href={venuePath(gig)}>{formatPlace(gig)}</Link> : formatPlace(gig)}{gig.country && `, ${gig.country}`}</p>
          {gig.review && <p className="mt-2.5 whitespace-pre-line wrap-break-word leading-snug">{gig.review}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:max-w-[52%] sm:justify-end">
          {!upcoming && gig.rating != null && <RatingStars rating={gig.rating} language={language} labels={labels} />}
          {located && <Link className="py-2 font-bold underline underline-offset-4 hover:decoration-3" href={concertPath(gig)}>{upcoming ? labels.whoGoes : labels.whoWasThere}</Link>}
          {aside}
        </div>
      </div>
    </Ticket>
  );
}
