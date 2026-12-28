"use client";

import { useCallback, useState } from "react";

/** State of a button that calls the server once: it is busy meanwhile, then done or in error. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState(false);

  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true); setError(null); setDone(false);
    try { await action(); setDone(true); }
    catch (cause) { setError(cause ?? true); }
    finally { setBusy(false); }
  }, []);

  return { busy, error, done, run };
}
