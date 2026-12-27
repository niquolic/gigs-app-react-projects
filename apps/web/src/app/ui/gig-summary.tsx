import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { PublicGig } from "../../lib/api";
import { formatGigDate, formatPlace, isUpcoming } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import Stars from "./stars";

type GigSummaryProps = { gig: PublicGig; language: AppLanguage; labels: Messages; aside?: ReactNode };

/** One gig of a list: date, artists, place, rating and review. `aside` holds what only its owner sees. */
export default function GigSummary({ gig, language, labels, aside }: GigSummaryProps) {
  const place = [formatPlace(gig), gig.country].filter(Boolean).join(", ");

  return (
    <article className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-start gap-3 border-t border-white/[0.07] py-4 sm:grid-cols-[68px_minmax(0,1fr)_auto] sm:gap-4">
      <div className="border-r border-dashed border-slate-500/40 pr-2 text-center sm:pr-3">
        <strong className="text-xl font-bold tracking-tight text-white">{formatGigDate(gig.date, language, { day: "numeric" })}</strong>
        <span className="mt-0.5 block text-[11px] text-slate-400">{formatGigDate(gig.date, language, { month: "short", year: "numeric" })}</span>
      </div>
      <div className="min-w-0">
        <h3 className="break-words text-sm font-semibold leading-6 text-slate-100">{gig.bands.join(" · ")}</h3>
        <p className="break-words text-sm leading-6 text-slate-400">{place}</p>
        {isUpcoming(gig.date)
          ? <span className="mt-1.5 inline-block rounded-md bg-amber-300/15 px-2 py-0.5 text-xs font-semibold text-amber-200">{labels.upcoming}</span>
          : gig.rating != null && <div className="mt-1.5"><Stars rating={gig.rating} language={language} labels={labels} /></div>}
        {gig.review && <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-300">{gig.review}</p>}
      </div>
      {aside}
    </article>
  );
}
