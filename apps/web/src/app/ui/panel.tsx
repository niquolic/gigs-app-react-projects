import type { ReactNode } from "react";
import Icon, { type IconName } from "./line-icon";

export const SURFACE = "rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423]";

export default function Panel({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 ${SURFACE} p-4 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-bold text-white">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

const TINTS = {
  indigo: "from-indigo-400/25 to-indigo-400/5 text-indigo-200",
  amber: "from-amber-300/25 to-amber-300/5 text-amber-200",
  pink: "from-pink-400/25 to-pink-400/5 text-pink-200",
  teal: "from-teal-300/25 to-teal-300/5 text-teal-200",
};

type StatTileProps = { label: string; value: string | number; detail?: string; icon?: IconName; tint?: keyof typeof TINTS };

export function StatTile({ label, value, detail, icon, tint = "indigo" }: StatTileProps) {
  return (
    <article className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5">
      <div className="flex items-center gap-3">
        {icon && <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${TINTS[tint]}`}><Icon name={icon} className="size-5" /></span>}
        <span className="text-xs text-slate-400">{label}</span>
      </div>
      <strong className={`line-clamp-2 break-words font-bold tracking-tight text-white ${typeof value === "number" && icon ? "mt-2 text-3xl" : icon ? "mt-3 text-xl" : "mt-1 text-xl"}`}>{value}</strong>
      {detail && <span className="mt-0.5 block truncate text-xs text-slate-400">{detail}</span>}
    </article>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <section className="mb-5 flex flex-col items-start justify-between gap-4 sm:mb-6 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">{title}<span className="bg-gradient-to-r from-indigo-300 to-amber-200 bg-clip-text text-transparent">.</span></h1>
        {subtitle && <p className="mt-1 hidden text-sm leading-6 text-slate-400 sm:block">{subtitle}</p>}
      </div>
      {action}
    </section>
  );
}
