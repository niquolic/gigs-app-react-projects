"use client";

import { useState, type ReactNode } from "react";
import type { Page } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Button from "./button";

type PagedListProps<T> = {
  /** Comes with the page. */
  first: Page<T>;
  /** Loads the others, on demand. */
  load: (page: number) => Promise<Page<T>>;
  children: (items: T[]) => ReactNode;
  labels: Messages;
};

/** List that grows page after page. */
export default function PagedList<T>({ first, load, children, labels }: PagedListProps<T>) {
  const [pages, setPages] = useState([first]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const last = pages[pages.length - 1];

  async function loadMore() {
    setLoading(true); setFailed(false);
    try {
      const next = await load(last.page + 1);
      setPages((current) => [...current, next]);
    } catch { setFailed(true); }
    finally { setLoading(false); }
  }

  return (
    <>
      {children(pages.flatMap((page) => page.content))}
      {failed && <p className="pt-3 font-bold text-danger" role="alert">{labels.genericError}</p>}
      {last.hasNext && <Button variant="link" className="mt-2 min-h-11" disabled={loading} onClick={() => void loadMore()}>{failed ? labels.retry : labels.more}</Button>}
    </>
  );
}
