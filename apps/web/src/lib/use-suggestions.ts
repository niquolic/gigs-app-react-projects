"use client";

import { useEffect, useState } from "react";

const MIN_LENGTH = 2;
const DELAY_MS = 200;

/** Answers of the server to what is being typed. They are only a help: nothing is said when they fail. `search` must keep the same identity between renders. */
export function useSuggestions<T>(query: string, search: (text: string, signal: AbortSignal) => Promise<T[]>) {
  const [found, setFound] = useState<T[]>([]);

  useEffect(() => {
    if (query.length < MIN_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      search(query, controller.signal).then((results) => { if (!controller.signal.aborted) setFound(results); }).catch(() => undefined);
    }, DELAY_MS);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, search]);

  return found;
}
