import { IMPORT_FIELDS, REQUIRED_FIELDS, type ImportField } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import { fieldLabel } from "./import-row";
import Section from "./section";

const HINTS = { bands: "formatBands", date: "formatDate", venue: "formatVenue", city: "formatCity", country: "formatCountry", price: "formatPrice", rating: "formatRating", review: "formatReview" } as const satisfies Record<ImportField, keyof Messages>;

/** Columns that a file can have. Their names are the titles of the template. */
export default function ImportFormat({ labels, onDownload }: { labels: Messages; onDownload: () => void }) {
  return (
    <>
      <Section title={labels.formatTitle}>
        <p className="mb-3 max-w-3xl leading-snug">{labels.formatHint}</p>
        <dl>
          {IMPORT_FIELDS.map((field) => (
            <div className="grid gap-x-6 gap-y-1 border-b-2 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]" key={field}>
              <dt className="flex items-baseline justify-between gap-3 text-lg font-extrabold sm:flex-col sm:justify-start sm:gap-0">{fieldLabel(field, labels)}
                <span className="type-print text-sm">{REQUIRED_FIELDS.has(field) ? labels.formatRequired : labels.formatOptional}</span>
              </dt>
              <dd className="leading-snug sm:pt-0.5">{labels[HINTS[field]]}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section tone="mint" title={labels.formatOtherTitle} size="small">
        <p className="mb-5 max-w-3xl leading-snug">{labels.formatOther}</p>
        <Button variant="secondary" size="large" onClick={onDownload}>{labels.importTemplate}</Button>
      </Section>
    </>
  );
}
