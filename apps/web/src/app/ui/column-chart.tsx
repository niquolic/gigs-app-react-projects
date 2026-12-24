"use client";

import { useState } from "react";

export type Column = { key: string; name: string; tick: string; count: number };

/** One series of columns. Pointing at a column, or tapping it, shows its value above the chart. */
export default function ColumnChart({ title, columns, format }: { title: string; columns: Column[]; format: (count: number) => string }) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(1, ...columns.map((column) => column.count));
  const peak = columns.find((column) => column.count === max);
  const shown = columns.find((column) => column.key === active) ?? peak;

  return (
    <div>
      <div aria-hidden="true">
        <p className="mb-3 text-sm text-slate-400">{shown && <><strong className="font-semibold text-white">{shown.name}</strong> · {format(shown.count)}</>}</p>
        <div className="flex h-36 items-end border-b border-white/15" onPointerLeave={() => setActive(null)}>
          {columns.map((column) => (
            <div className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px" key={column.key} onPointerEnter={() => setActive(column.key)} onPointerDown={() => setActive(column.key)}>
              {column.count > 0 && <div className={`w-full max-w-6 rounded-t transition-colors ${column.key === shown?.key ? "bg-[#a5a4ff]" : "bg-indigo"}`} style={{ height: `${(column.count / max) * 100}%` }} />}
            </div>
          ))}
        </div>
        <div className="mt-2 flex">
          {columns.map((column) => <span className="flex min-w-0 flex-1 justify-center whitespace-nowrap text-[11px] tabular-nums text-slate-400" key={column.key}>{column.tick}</span>)}
        </div>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>{columns.map((column) => <tr key={column.key}><th scope="row">{column.name}</th><td>{format(column.count)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
