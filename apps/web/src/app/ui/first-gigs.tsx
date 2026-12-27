import { useDashboard } from "../dashboard/dashboard-shell";
import ChoiceCard from "./choice-card";

/** Shown wherever there is no gig yet: type the first one, or import a list. */
export default function FirstGigs() {
  const { t, openCreate } = useDashboard();
  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
      <ChoiceCard icon="ticket" title={t.firstAddTitle} text={t.firstAddText} action={t.first} onClick={openCreate} />
      <ChoiceCard icon="upload" title={t.firstImportTitle} text={t.firstImportText} action={t.firstImport} href="/dashboard/import" />
    </div>
  );
}
