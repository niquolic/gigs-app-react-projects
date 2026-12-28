import { TONES } from "../../lib/tones";
import { useDashboard } from "../(member)/dashboard-shell";
import ChoiceCard from "./choice-card";

/** Shown wherever there is no gig yet: type the first one, or import a list. */
export default function FirstGigs() {
  const { t, openCreate } = useDashboard();
  return (
    <div className="grid gap-3.5 md:grid-cols-2">
      <ChoiceCard look={TONES.mint} icon="plus" title={t.firstAddTitle} text={t.firstAddText} action={t.first} onClick={openCreate} />
      <ChoiceCard look="on-page bg-page border-2 border-ink" icon="upload" title={t.firstImportTitle} text={t.firstImportText} action={t.firstImport} href="/dashboard/import" />
    </div>
  );
}
