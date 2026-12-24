import type { Gig } from "../../lib/api";
import { formatGigDate, formatMoney, formatPlace, isUpcoming } from "../../lib/format";
import { useDashboard } from "../dashboard/dashboard-shell";
import Button from "./button";
import Stars from "./stars";

export default function GigRow({ gig }: { gig: Gig }) {
  const { t, preferences: { language, currency }, openEdit, removeGig } = useDashboard();
  const bands = gig.bands.join(" · ");
  const place = [formatPlace(gig), gig.country].filter(Boolean).join(", ");

  return (
    <article className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-start gap-3 border-t border-white/[0.07] py-4 sm:grid-cols-[68px_minmax(0,1fr)_auto] sm:gap-4">
      <div className="border-r border-dashed border-slate-500/40 pr-2 text-center sm:pr-3">
        <strong className="text-xl font-bold tracking-tight text-white">{formatGigDate(gig.date, language, { day: "numeric" })}</strong>
        <span className="mt-0.5 block text-[11px] text-slate-400">{formatGigDate(gig.date, language, { month: "short", year: "numeric" })}</span>
      </div>
      <div className="min-w-0">
        <h3 className="break-words text-sm font-semibold leading-6 text-slate-100">{bands}</h3>
        <p className="break-words text-sm leading-6 text-slate-400">{place}</p>
        {isUpcoming(gig.date)
          ? <span className="mt-1.5 inline-block rounded-md bg-amber-300/15 px-2 py-0.5 text-xs font-semibold text-amber-200">{t.upcoming}</span>
          : gig.rating != null && <div className="mt-1.5"><Stars rating={gig.rating} language={language} labels={t} /></div>}
        {gig.review && <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-300">{gig.review}</p>}
      </div>
      <div className="text-right">
        <span className="text-sm font-semibold tabular-nums text-white">{formatMoney(gig.price, currency, language)}</span>
        <div className="mt-2 flex justify-end gap-1.5">
          <Button variant="icon" className="size-9 rounded-lg hover:bg-indigo-400/20" aria-label={`${t.editAction} ${bands}`} title={t.edit} onClick={() => openEdit(gig)}>✎</Button>
          <Button variant="icon" className="size-9 rounded-lg hover:bg-rose-400/20" aria-label={`${t.deleteAction} ${bands}`} title={t.delete} onClick={() => void removeGig(gig)}>×</Button>
        </div>
      </div>
    </article>
  );
}
