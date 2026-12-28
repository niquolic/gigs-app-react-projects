"use client";

import { useState } from "react";

export type Column = { key: string; name: string; tick: string; count: number };

/** Lines across the columns, like a pile of tickets. */
const PILE = "bg-[repeating-linear-gradient(0deg,var(--fg)_0_2px,var(--fill)_2px_11px)]";

/** One series of columns. Pointing at a column, or tapping it, shows its value above the chart. */
export default function ColumnChart({ title, columns, format, tall = false }: { title: string; columns: Column[]; format: (count: number) => string; tall?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(1, ...columns.map((column) => column.count));
  const peak = columns.find((column) => column.count === max);
  const shown = columns.find((column) => column.key === active) ?? peak;

  return (
    <div>
      <div aria-hidden="true">
        <p className="mb-3">{shown && <><strong className="font-extrabold">{shown.name}</strong>, {format(shown.count)}</>}</p>
        <div className={`flex items-end border-b-2 ${tall ? "h-44 sm:h-60" : "h-40"}`} onPointerLeave={() => setActive(null)}>
          {columns.map((column) => (
            <div className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px sm:px-1" key={column.key} onPointerEnter={() => setActive(column.key)} onPointerDown={() => setActive(column.key)}>
              {column.count > 0 && <div className={`w-full max-w-16 ${PILE} ${column.key === shown?.key ? "[--fill:var(--red)]" : "[--fill:var(--bar,#fff)]"}`} style={{ height: `${(column.count / max) * 100}%` }} />}
            </div>
          ))}
        </div>
        <div className="mt-2 flex">
          {columns.map((column) => <span className="type-print flex min-w-0 flex-1 justify-center whitespace-nowrap text-[13px]" key={column.key}>{column.tick}</span>)}
        </div>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>{columns.map((column) => <tr key={column.key}><th scope="row">{column.name}</th><td>{format(column.count)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
