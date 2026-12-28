"use client";

import { useEffect } from "react";
import { useDashboard } from "../app/(member)/dashboard-shell";
import type { Subscription } from "./api";
import { useLoaded } from "./use-loaded";

/** Subscription loaded by a page, which then keeps the rest of the space up to date: the footer, the home page. */
export function useSubscription(load: () => Promise<Subscription>) {
  const { showSubscription } = useDashboard();
  const loaded = useLoaded(load);
  useEffect(() => { if (loaded.data) showSubscription(loaded.data); }, [loaded.data, showSubscription]);
  return loaded;
}
