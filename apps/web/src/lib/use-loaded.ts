"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Data of a page. `load` must keep the same identity between renders, and the data is loaded again when it or
 * `version` changes. The former data stays on screen meanwhile. `revision` changes with the data: use it as a
 * key for the parts that keep their own state, such as a list with more pages.
 */
export function useLoaded<T>(load: () => Promise<T>, version?: unknown) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [revision, setRevision] = useState(0);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const call = ++latest.current;
    setError(null);
    try {
      const loaded = await load();
      if (call !== latest.current) return;
      setData(loaded); setRevision(call);
    } catch (cause) {
      if (call !== latest.current) return;
      setData(null); setError(cause);
    }
  }, [load]);

  useEffect(() => { void reload(); }, [reload, version]);

  return { data, error, revision, reload, setData };
}
