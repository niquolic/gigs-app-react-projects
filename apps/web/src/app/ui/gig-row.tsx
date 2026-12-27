import type { Gig } from "../../lib/api";
import { formatMoney } from "../../lib/format";
import { useDashboard } from "../dashboard/dashboard-shell";
import Button from "./button";
import GigSummary from "./gig-summary";

export default function GigRow({ gig }: { gig: Gig }) {
  const { t, preferences: { language, currency }, openEdit, removeGig } = useDashboard();
  const bands = gig.bands.join(" · ");

  return <GigSummary gig={gig} language={language} labels={t} aside={
    <div className="text-right">
      <span className="text-sm font-semibold tabular-nums text-white">{formatMoney(gig.price, currency, language)}</span>
      <div className="mt-2 flex justify-end gap-1.5">
        <Button variant="icon" className="size-9 rounded-lg hover:bg-indigo-400/20" aria-label={`${t.editAction} ${bands}`} title={t.edit} onClick={() => openEdit(gig)}>✎</Button>
        <Button variant="icon" className="size-9 rounded-lg hover:bg-rose-400/20" aria-label={`${t.deleteAction} ${bands}`} title={t.delete} onClick={() => void removeGig(gig)}>×</Button>
      </div>
    </div>
  } />;
}
