import type { ReactNode } from "react";
import Link from "next/link";
import { profilePath } from "../../lib/return-path";
import { TONES, toneOf } from "../../lib/tones";

/** One member of a list: initial, login, a detail, and what can be done. */
export default function MemberRow({ login, detail, action }: { login: string; detail?: ReactNode; action?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b-2 py-3">
      <span className={`type-title grid size-11 shrink-0 place-items-center text-lg uppercase ${TONES[toneOf(login)]}`} aria-hidden="true">{login[0]}</span>
      <div className="min-w-0 flex-1">
        <Link className="type-title block truncate py-0.5 text-lg hover:underline" href={profilePath(login)}>{login}</Link>
        {detail && <div className="type-print text-sm text-soft">{detail}</div>}
      </div>
      {action}
    </li>
  );
}
