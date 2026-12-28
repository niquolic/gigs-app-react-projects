"use client";

import { useCallback, useEffect, useState } from "react";
import type { Redirect } from "./api";

/** Leaves for a page prepared by the server, such as a payment page. It stays busy until the browser is gone. */
export function useRedirect() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  // The "back" button can show this page as it was left, still busy.
  useEffect(() => {
    const wakeUp = (event: PageTransitionEvent) => { if (event.persisted) setBusy(false); };
    window.addEventListener("pageshow", wakeUp);
    return () => window.removeEventListener("pageshow", wakeUp);
  }, []);

  const leave = useCallback(async (prepare: () => Promise<Redirect>) => {
    setBusy(true); setError(null);
    try { window.location.assign((await prepare()).url); }
    catch (cause) { setError(cause ?? true); setBusy(false); }
  }, []);

  return { busy, error, leave };
}
