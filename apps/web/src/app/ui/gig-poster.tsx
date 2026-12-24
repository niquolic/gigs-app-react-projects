import type { Gig } from "../../lib/api";
import { formatGigDate, formatPlace } from "../../lib/format";
import { useDashboard } from "../dashboard/dashboard-shell";
import Icon from "./line-icon";
import Stars from "./stars";

const COLORS = [
  "from-indigo-500 to-fuchsia-600",
  "from-pink-500 to-orange-400",
  "from-teal-500 to-blue-600",
  "from-violet-600 to-sky-500",
  "from-rose-600 to-purple-700",
  "from-emerald-500 to-teal-700",
];

/** The headliner picks the colour, so an artist always keeps the same one. */
function posterColor(gig: Gig) {
  const sum = [...(gig.bands[0] ?? "")].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
}

export default function GigPoster({ gig }: { gig: Gig }) {
  const { t, preferences: { language } } = useDashboard();
  const [headliner, ...others] = gig.bands;

  return (
    <article className="flex w-60 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel sm:w-auto">
      <div className={`relative flex h-32 flex-col justify-end overflow-hidden bg-gradient-to-br p-4 sm:h-40 ${posterColor(gig)}`}>
        <svg className="absolute -right-8 -top-8 size-36 text-white/20" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{[12, 20, 28, 36, 44].map((radius) => <circle cx="50" cy="50" r={radius} key={radius} />)}</svg>
        <span className="absolute inset-0 bg-gradient-to-t from-black/55 to-black/5" />
        <h3 className="relative line-clamp-2 break-words text-xl font-black leading-tight tracking-tight text-white">{headliner}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4 text-sm text-slate-300">
        {others.length > 0 && <p className="truncate text-slate-400">+ {others.join(", ")}</p>}
        <p className="flex items-center gap-2"><Icon name="pin" className="size-4 text-slate-400" /><span className="truncate">{formatPlace(gig)}</span></p>
        <p className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-slate-400" />{formatGigDate(gig.date, language, { day: "numeric", month: "short", year: "numeric" })}</p>
        {gig.rating != null && <div className="mt-auto pt-1.5"><Stars rating={gig.rating} language={language} labels={t} size={18} /></div>}
      </div>
    </article>
  );
}
