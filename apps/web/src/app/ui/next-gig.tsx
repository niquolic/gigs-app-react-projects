import type { Gig } from "../../lib/api";
import { countdownParts, formatGigDate, formatPlace } from "../../lib/format";
import { useDashboard } from "../dashboard/dashboard-shell";
import Icon from "./line-icon";

/** The next gig, drawn as a ticket whose stub counts the days. */
export default function NextGig({ gig }: { gig: Gig }) {
  const { t, preferences: { language } } = useDashboard();
  const countdown = countdownParts(gig.date, language);
  const notch = "absolute left-0 size-5 -translate-x-1/2 rounded-full bg-ink";

  return (
    <section className="flex overflow-hidden rounded-2xl bg-gradient-to-r from-amber-200 to-amber-300 text-[#1c1505]">
      <div className="min-w-0 flex-1 p-4 sm:p-6">
        <h2 className="text-xs font-bold text-amber-900">{t.nextGig}</h2>
        <p className="mt-1 line-clamp-2 break-words text-xl font-black leading-snug tracking-tight sm:text-2xl">{gig.bands.join(" · ")}</p>
        <div className="mt-3 flex flex-col gap-x-6 gap-y-1.5 text-sm font-medium sm:flex-row">
          <p className="flex items-center gap-2"><Icon name="pin" className="size-4" />{formatPlace(gig)}</p>
          <p className="flex items-center gap-2"><Icon name="calendar" className="size-4" />{formatGigDate(gig.date, language, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
      </div>
      <p className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-amber-900/40 px-2 text-center text-sm font-bold sm:w-36">
        <span className={`${notch} -top-2.5`} /><span className={`${notch} -bottom-2.5`} />
        <span>{countdown.before} </span>
        {countdown.number && <><strong className="text-4xl font-black leading-none tracking-tight sm:text-5xl">{countdown.number}</strong><span> {countdown.after}</span></>}
      </p>
    </section>
  );
}
