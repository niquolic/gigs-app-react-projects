"use client";

import { useCallback, useEffect, useState } from "react";
import type { Page } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import Panel from "./panel";
import RankingList, { type Entry } from "./ranking-list";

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
      <RankingList entries={entries} />
      {failed && <p className="pt-3 text-sm text-rose-200" role="alert">{labels.statError}</p>}
      {nextPage !== null && (failed || entries.length > 0) && <Button variant="link" className="pt-3" disabled={loading} onClick={() => void loadPage(nextPage)}>{failed ? labels.retry : `${labels.more} →`}</Button>}
    </Panel>
  );
}
