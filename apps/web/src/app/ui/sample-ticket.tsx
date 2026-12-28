import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatGigDate } from "../../lib/format";
import type { SampleGig } from "../../lib/sample-gigs";
import { TONES, type Tone } from "../../lib/tones";

/** Ticket that only decorates the pages for visitors. */
export default function SampleTicket({ gig, language, tone, className = "" }: { gig: SampleGig; language: AppLanguage; tone: Tone; className?: string }) {
  return (
    <div className={`w-max min-w-80 px-5 py-4.5 ${TONES[tone]} ${className}`}>
      <p className="type-print text-sm">{formatGigDate(gig.date, language, { day: "numeric", month: "short", year: "numeric" })}</p>
      <p className="type-poster mt-2 whitespace-nowrap text-[3.1rem]">{gig.artist}</p>
      <p className="type-print mt-2 text-sm">{gig.place}</p>
    </div>
  );
}
