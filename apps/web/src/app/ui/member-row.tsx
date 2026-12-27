import type { ReactNode } from "react";
import Link from "next/link";
import { profilePath } from "../../lib/return-path";

/** One member of a list: initial, login, a detail, and what can be done. */
export default function MemberRow({ login, detail, action, children }: { login: string; detail?: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <li className="border-t border-white/[0.07] py-3 first:border-t-0">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 text-sm font-bold uppercase text-white" aria-hidden="true">{login[0]}</span>
        <div className="min-w-0 flex-1">
          <Link className="block truncate text-sm font-semibold text-white transition hover:text-indigo-200 hover:underline" href={profilePath(login)}>{login}</Link>
          {detail && <div className="text-xs text-slate-400">{detail}</div>}
        </div>
        {action}
      </div>
      {children}
    </li>
  );
}
