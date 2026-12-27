import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatGigDate, formatMoney, formatPlace, formatRating } from "../../lib/format";
import type { ImportField, ImportRow as Row } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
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

/** One line of the file, as the gig it will become. */
export default function ImportRow({ row: { line, gig, warnings }, status, missing, included, onIncludedChange, onEdit, language, currency, labels }: ImportRowProps) {
  const details = [
    gig.date && formatGigDate(gig.date, language, { day: "numeric", month: "short", year: "numeric" }),
    formatPlace(gig), gig.country,
    gig.price !== null && formatMoney(gig.price, currency, language),
    gig.rating !== null && `${formatRating(gig.rating, language)} ★`,
  ].filter(Boolean);

  return (
    <li className="flex items-start gap-3 border-t border-white/10 py-3 first:border-t-0">
      <input className="mt-1 size-5 shrink-0 accent-indigo-500 disabled:opacity-30" type="checkbox" checked={included} disabled={status === "incomplete"} onChange={(event) => onIncludedChange(event.target.checked)} aria-label={`${labels.includeRow} ${line}`} />
      <div className={`min-w-0 flex-1 ${included || status === "incomplete" ? "" : "opacity-60"}`}>
        <p className="break-words text-sm font-semibold text-white">{gig.bands.join(" · ") || labels.untitledGig}</p>
        <p className="mt-0.5 break-words text-xs leading-5 text-slate-400">{details.join(" · ")}</p>
        {status === "incomplete" && <p className="mt-0.5 text-xs text-amber-200">{labels.missing} {missing.map((field) => fieldLabel(field, labels).toLowerCase()).join(", ")}</p>}
        {status === "duplicate" && <p className="mt-0.5 text-xs text-amber-200">{labels.duplicate}</p>}
        {warnings.map((warning) => <p className="mt-0.5 text-xs text-amber-200" key={warning}>{labels[warning]}</p>)}
      </div>
      <Button variant="chip" className="shrink-0 px-2 py-2" onClick={onEdit} aria-label={`${status === "incomplete" ? labels.complete : labels.edit}, ${labels.line.toLowerCase()} ${line}`}>{status === "incomplete" ? labels.complete : labels.edit}</Button>
    </li>
  );
}
