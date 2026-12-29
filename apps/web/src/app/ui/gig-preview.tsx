import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { GigValues } from "../../lib/api";
import { formatGigDate, formatMoney, formatPlace } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import { TONES, toneOf } from "../../lib/tones";
import Barcode from "./barcode";
import PosterName from "./poster-name";
import RatingStars from "./rating-stars";

type GigPreviewProps = { gig: Pick<GigValues, "bands" | "date" | "venue" | "city" | "country" | "rating"> & { price: number | null }; language: AppLanguage; currency: string; labels: Messages };

/** Ticket that fills up while a gig is being typed. */
export default function GigPreview({ gig, language, currency, labels }: GigPreviewProps) {
  const [headliner, ...others] = gig.bands;
  const tone = headliner ? toneOf(headliner) : "yellow";
  return (
    <div className="on-color grid h-full content-center bg-mint p-8" aria-hidden="true">
      <p className="type-title mb-6 text-2xl">{labels.ticketPreview}</p>
      {/* The ground is mint: a mint ticket would vanish in it. */}
      <div className={`ticket-tall -rotate-2 [--tear:calc(100%-5.5rem)] ${TONES[tone === "mint" ? "yellow" : tone]}`}>
        <div className="@container flex min-h-72 flex-col justify-between gap-6 p-6">
          <p className="type-print flex justify-between gap-3 text-sm"><span>{gig.date ? formatGigDate(gig.date, language, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : labels.date}</span><span>{gig.price ? formatMoney(gig.price, currency, language) : ""}</span></p>
          <div className={headliner ? "" : "opacity-35"}><PosterName as="p" max={6} name={headliner ?? labels.artists} />{others.length > 0 && <p className="type-poster mt-3 wrap-break-word text-2xl">+ {others.join(", ")}</p>}</div>
          <p className="type-print min-h-10 text-sm">{[formatPlace(gig), gig.country].filter(Boolean).join(", ")}</p>
        </div>
        <div className="flex h-22 items-center justify-between gap-4 border-t-2 border-dashed px-6">{gig.rating === null ? <span /> : <RatingStars rating={gig.rating} language={language} labels={labels} />}<Barcode className="h-10 w-28" /></div>
      </div>
    </div>
  );
}
