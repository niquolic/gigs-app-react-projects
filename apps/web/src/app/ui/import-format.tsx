import { IMPORT_FIELDS, REQUIRED_FIELDS, type ImportField } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import { fieldLabel } from "./import-row";
import Notice from "./notice";
import Panel from "./panel";

const HINTS = { bands: "formatBands", date: "formatDate", venue: "formatVenue", city: "formatCity", country: "formatCountry", price: "formatPrice", rating: "formatRating", review: "formatReview" } as const satisfies Record<ImportField, keyof Messages>;

/** Columns that a file can have. Their names are the titles of the template. */
export default function ImportFormat({ labels, onDownload }: { labels: Messages; onDownload: () => void }) {
  return (
    <Panel title={labels.formatTitle} action={<Button variant="secondary" size="small" onClick={onDownload}>{labels.importTemplate}</Button>}>
      <p className="mb-5 max-w-3xl text-sm leading-6 text-slate-400">{labels.formatHint}</p>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        {IMPORT_FIELDS.map((field) => {
          const required = REQUIRED_FIELDS.has(field);
          return (
            <div className="border-t border-white/10 pt-3" key={field}>
              <dt className="flex items-baseline justify-between gap-2 text-sm font-semibold text-white">{fieldLabel(field, labels)}
                <span className={`text-xs font-semibold ${required ? "text-amber-200" : "text-slate-500"}`}>{required ? labels.formatRequired : labels.formatOptional}</span>
              </dt>
              <dd className="mt-1 text-sm leading-6 text-slate-400">{labels[HINTS[field]]}</dd>
            </div>
          );
        })}
      </dl>
      <Notice className="mt-6"><strong className="font-semibold text-white">{labels.formatOtherTitle}</strong> {labels.formatOther}</Notice>
    </Panel>
  );
}
