import { fitText } from "../../lib/fit-text";

export type Figure = { label: string; value: string | number; detail?: string };

type FiguresProps = {
  items: Figure[];
  /** Rows of four, for a list too long for one row. */
  rows?: boolean;
};

/** Key numbers of a page, side by side. A number stays on one line, a name is cut between two words. */
export default function Figures({ items, rows = false }: FiguresProps) {
  return (
    <dl className={`grid grid-cols-2 gap-x-5 gap-y-7 ${rows ? "sm:grid-cols-4" : "sm:grid-cols-[repeat(auto-fit,minmax(145px,1fr))]"}`}>
      {items.map(({ label, value, detail }) => {
        const text = String(value);
        const name = /\p{L}{3}/u.test(text);
        return (
          <div className="@container flex min-w-0 flex-col-reverse justify-end gap-1.5" key={label}>
            <dt className="leading-snug">{label}{detail && <span className="type-print block text-sm text-soft">{detail}</span>}</dt>
            {/* The smallest height keeps the labels of a row level. */}
            <dd className={`flex min-h-11 items-end ${name ? "type-poster" : "type-title whitespace-nowrap"}`} style={{ fontSize: name ? fitText(text, { letters: "poster", wrap: "words", min: 1.5, max: 2.9 }) : fitText(text, { letters: "title", wrap: "never", min: 1, max: 2.75 }) }}><span className="min-w-0 wrap-break-word">{value}</span></dd>
          </div>
        );
      })}
    </dl>
  );
}
