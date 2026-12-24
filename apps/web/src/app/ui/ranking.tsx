"use client";

import { useCallback, useEffect, useState } from "react";
import type { Page } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import Panel from "./panel";

type Entry = { key: string; name: string; detail?: string; count: number };

export const toRanking = <T,>({ content, hasNext }: Page<T>, toEntry: (item: T) => Entry) => ({ entries: content.map(toEntry), hasNext });

type RankingProps = { title: string; load: (page: number) => Promise<ReturnType<typeof toRanking>>; labels: Messages };

/**
 * Ranking loaded page after page. `load` must keep the same identity between renders.
 * Side by side, rankings share the same row height and the same height for one page, then each one grows alone.
 */
export default function Ranking({ title, load, labels }: RankingProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const loadPage = useCallback(async (page: number) => {
    setLoading(true); setFailed(false);
    try {
      const result = await load(page);
      setEntries((current) => (page === 0 ? result.entries : [...current, ...result.entries]));
      setNextPage(result.hasNext ? page + 1 : null);
    } catch { setFailed(true); }
    finally { setLoading(false); }
  }, [load]);

  useEffect(() => { void loadPage(0); }, [loadPage]);

  return (
    <Panel title={title} className="self-start md:min-h-97.5">
      <ol>{entries.map((item, index) => (
        <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={item.key}>
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">{index + 1}</span>
          <span className="min-w-0 flex-1 break-words text-slate-200 md:truncate" title={[item.name, item.detail].filter(Boolean).join(", ")}>{item.name}{item.detail && <small className="ml-2 text-xs text-slate-400">{item.detail}</small>}</span>
          <strong className="text-lg font-bold tabular-nums tracking-tight text-white">{item.count}</strong>
        </li>
      ))}</ol>
      {failed && <p className="pt-3 text-sm text-rose-200" role="alert">{labels.statError}</p>}
      {nextPage !== null && (failed || entries.length > 0) && <Button variant="link" className="pt-3" disabled={loading} onClick={() => void loadPage(nextPage)}>{failed ? labels.retry : `${labels.more} →`}</Button>}
    </Panel>
  );
}
