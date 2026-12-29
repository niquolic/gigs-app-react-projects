import Link from "next/link";
import type { Gig } from "../../lib/api";
import { concertPath } from "../../lib/community";
import { formatGigDate, formatMoney, formatPlace, isUpcoming } from "../../lib/format";
import { toneOf } from "../../lib/tones";
import { useDashboard } from "../(member)/dashboard-shell";
import Barcode from "./barcode";
import FeatureTicket from "./feature-ticket";
import PosterName from "./poster-name";
import RatingStars from "./rating-stars";

/** The gig at the top of the home page: the next one, or the latest one when nothing is planned. */
export default function FeaturedGig({ gig }: { gig: Gig }) {
  const { t, preferences: { language, currency } } = useDashboard();
  const [headliner = "", ...others] = gig.bands;
  const upcoming = isUpcoming(gig.date);

  return (
    // The band of the page is pink: a pink ticket would vanish in it.
    <FeatureTicket tilted tone={toneOf(headliner) === "pink" ? "yellow" : toneOf(headliner)} stub={<>
      <div>
        <p className="type-title text-2xl">{upcoming ? t.nextGig : t.lastGig}</p>
        {!upcoming && gig.rating != null && <div className="mt-3"><RatingStars rating={gig.rating} language={language} labels={t} /></div>}
        {gig.venue && gig.city && <Link className="mt-1.5 inline-block py-2 font-bold underline underline-offset-4 hover:decoration-3" href={concertPath(gig)}>{upcoming ? t.whoGoes : t.whoWasThere}</Link>}
      </div>
      <Barcode className="h-12 max-md:max-w-32" />
    </>}>
      <p className="type-print flex flex-wrap justify-between gap-x-6 gap-y-1"><span>{formatGigDate(gig.date, language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span><span>{formatMoney(gig.price, currency, language)}</span></p>
      <PosterName name={headliner || t.untitledGig} />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        {others.length > 0 && <p className="type-poster min-w-0 wrap-break-word text-3xl">+ {others.join(", ")}</p>}
        <p className="type-print">{formatPlace(gig)}</p>
      </div>
    </FeatureTicket>
  );
}
