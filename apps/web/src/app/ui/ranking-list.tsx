import Link from "next/link";

export type Entry = { key: string; name: string; detail?: string; count: number; href?: string };

/** Numbered names with their count. */
export default function RankingList({ entries }: { entries: Entry[] }) {
  return (
    <ol>{entries.map((item, index) => (
      <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={item.key}>
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">{index + 1}</span>
        <span className="min-w-0 flex-1 break-words text-slate-200 md:truncate" title={[item.name, item.detail].filter(Boolean).join(", ")}>{item.href ? <Link className="transition hover:text-indigo-200 hover:underline" href={item.href}>{item.name}</Link> : item.name}{item.detail && <small className="ml-2 text-xs text-slate-400">{item.detail}</small>}</span>
        <strong className="text-lg font-bold tabular-nums tracking-tight text-white">{item.count}</strong>
      </li>
    ))}</ol>
  );
}
