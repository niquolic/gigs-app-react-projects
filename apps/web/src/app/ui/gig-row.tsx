import type { Gig } from "../../lib/api";
import { formatMoney } from "../../lib/format";
import { useDashboard } from "../(member)/dashboard-shell";
import Button from "./button";
import GigSummary from "./gig-summary";
import Icon from "./line-icon";

/** One gig of the user, with its price and the way to change it. */
export default function GigRow({ gig, year }: { gig: Gig; year?: boolean }) {
  const { t, preferences: { language, currency }, openEdit } = useDashboard();

  return <GigSummary gig={gig} year={year} language={language} labels={t} aside={<>
    <span className="type-print text-sm">{formatMoney(gig.price, currency, language)}</span>
    <Button variant="icon" className="-my-1 -mr-2 ml-auto" aria-label={`${t.editAction} ${gig.bands.join(", ")}`} title={t.edit} onClick={() => openEdit(gig)}><Icon name="pencil" className="size-5" /></Button>
  </>} />;
}
