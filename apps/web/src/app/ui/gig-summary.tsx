import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { PublicGig } from "../../lib/api";
import { artistPath, concertPath, venuePath } from "../../lib/community";
import { formatGigDate, formatPlace, isUpcoming } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import { profilePath } from "../../lib/return-path";
import Stars from "./stars";

type GigSummaryProps = { gig: PublicGig; author?: string; language: AppLanguage; labels: Messages; aside?: ReactNode };

const LINK = "transition hover:text-indigo-200 hover:underline";

/** One gig of a list: date, artists, place, rating and review. `aside` holds what can be done with it. */
export default function GigSummary({ gig, author, language, labels, aside }: GigSummaryProps) {
  const upcoming = isUpcoming(gig.date);
  // Some old gigs have no venue or no city: they cannot be recognised in the gigs of other people.
  const located = Boolean(gig.venue && gig.city);

  return (
    <article className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-start gap-3 border-t border-white/[0.07] py-4 sm:grid-cols-[68px_minmax(0,1fr)_auto] sm:gap-4">
      <div className="border-r border-dashed border-slate-500/40 pr-2 text-center sm:pr-3">
        <strong className="text-xl font-bold tracking-tight text-white">{formatGigDate(gig.date, language, { day: "numeric" })}</strong>
        <span className="mt-0.5 block text-[11px] text-slate-400">{formatGigDate(gig.date, language, { month: "short", year: "numeric" })}</span>
      </div>
      <div className="min-w-0">
        {author && <Link className={`mb-0.5 block truncate text-lg font-bold leading-6 text-indigo-300 ${LINK}`} href={profilePath(author)}>{author}</Link>}
        <h3 className="break-words text-sm font-semibold leading-6 text-slate-100">{gig.bands.map((band, index) => <Fragment key={band}>{index > 0 && " · "}<Link className={LINK} href={artistPath(band)}>{band}</Link></Fragment>)}</h3>
        <p className="break-words text-sm leading-6 text-slate-400">{located ? <Link className={LINK} href={venuePath(gig)}>{formatPlace(gig)}</Link> : formatPlace(gig)}{gig.country && `, ${gig.country}`}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          {upcoming
            ? <span className="rounded-md bg-amber-300/15 px-2 py-0.5 text-xs font-semibold text-amber-200">{labels.upcoming}</span>
            : gig.rating != null && <Stars rating={gig.rating} language={language} labels={labels} />}
          {located && <Link className={`text-xs font-semibold text-indigo-300 ${LINK}`} href={concertPath(gig)}>{upcoming ? labels.whoGoes : labels.whoWasThere}</Link>}
        </div>
        {gig.review && <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-300">{gig.review}</p>}
      </div>
      {aside}
    </article>
  );
}
