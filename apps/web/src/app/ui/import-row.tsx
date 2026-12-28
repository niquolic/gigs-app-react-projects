import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatGigDate, formatMoney, formatPlace, formatRating } from "../../lib/format";
import type { ImportField, ImportRow as Row } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import { TONES } from "../../lib/tones";
import Button from "./button";

export type RowStatus = "ready" | "incomplete" | "duplicate";

const FIELD_LABELS = { bands: "artists", date: "date", venue: "venue", city: "city", country: "country", price: "price", rating: "rating", review: "review" } as const satisfies Record<ImportField, keyof Messages>;
export const fieldLabel = (field: ImportField, labels: Messages) => labels[FIELD_LABELS[field]];

type ImportRowProps = {
  row: Row;
  status: RowStatus;
  missing: ImportField[];
  included: boolean;
  onIncludedChange: (included: boolean) => void;
  onEdit: () => void;
  language: AppLanguage;
  currency: string;
  labels: Messages;
};

const LOOKS: Record<RowStatus, string> = { ready: TONES.mint, duplicate: TONES.grey, incomplete: "border-2 border-dashed" };

/** One line of the file, as the gig it will become. */
export default function ImportRow({ row: { line, gig, warnings }, status, missing, included, onIncludedChange, onEdit, language, currency, labels }: ImportRowProps) {
  const details = [
    gig.date && formatGigDate(gig.date, language, { day: "numeric", month: "short", year: "numeric" }),
    formatPlace(gig), gig.country,
    gig.price !== null && formatMoney(gig.price, currency, language),
    gig.rating !== null && `${formatRating(gig.rating, language)} ${labels.outOf}`,
  ].filter(Boolean);
  const problems = [
    status === "incomplete" && `${labels.missing} ${missing.map((field) => fieldLabel(field, labels).toLowerCase()).join(", ")}`,
    status === "duplicate" && labels.duplicate,
    ...warnings.map((warning) => labels[warning]),
  ].filter((problem) => problem !== false);

  return (
    <li className={`grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-2 py-2.5 pr-3.5 sm:grid-cols-[3.75rem_minmax(0,1fr)_auto] sm:gap-x-4 sm:pr-5 ${LOOKS[status]}`}>
      <input className="size-6 justify-self-center disabled:opacity-40" type="checkbox" checked={included} disabled={status === "incomplete"} onChange={(event) => onIncludedChange(event.target.checked)} aria-label={`${labels.includeRow} ${line}`} />
      <div className="min-w-0 py-1">
        <p className="type-poster wrap-break-word text-[1.8rem]">{gig.bands.join(", ") || labels.untitledGig}</p>
        <p className="type-print mt-1 wrap-break-word text-sm">{details.join(", ")}</p>
        {problems.map((problem) => <p className="mt-1 text-sm font-bold" key={problem}>{problem}</p>)}
      </div>
      <Button variant="chip" className="min-h-11 justify-self-start max-sm:col-start-2" onClick={onEdit} aria-label={`${status === "incomplete" ? labels.complete : labels.edit}, ${labels.line.toLowerCase()} ${line}`}>{status === "incomplete" ? labels.complete : labels.edit}</Button>
    </li>
  );
}
