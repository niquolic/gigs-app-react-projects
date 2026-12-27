"use client";

import { useState } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { api, type Page, type PublicGig } from "../../lib/api";
import { messages } from "../../lib/messages";
import Button from "./button";
import GigSummary from "./gig-summary";

export function GigSummaries({ gigs, language }: { gigs: PublicGig[]; language: AppLanguage }) {
  // Public gigs have no ID, and the list only grows at its end.
  return <div className="-mt-2 [&>article:first-child]:border-t-0">{gigs.map((gig, index) => <GigSummary key={index} gig={gig} language={language} labels={messages[language]} />)}</div>;
}

/** Past gigs of a public profile. The first page comes with the profile, the others on demand. */
export default function PublicGigs({ login, first, language }: { login: string; first: Page<PublicGig>; language: AppLanguage }) {
  const t = messages[language];
  const [pages, setPages] = useState([first]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const last = pages[pages.length - 1];

  async function loadMore() {
    setLoading(true); setFailed(false);
    try {
      const next = await api.getPublicGigs(login, last.page + 1);
      setPages((current) => [...current, next]);
    } catch { setFailed(true); }
    finally { setLoading(false); }
  }

  return (
    <>
      <GigSummaries gigs={pages.flatMap((page) => page.content)} language={language} />
      {failed && <p className="pt-3 text-sm text-rose-200" role="alert">{t.genericError}</p>}
      {last.hasNext && <Button variant="link" className="py-3" disabled={loading} onClick={() => void loadMore()}>{failed ? t.retry : `${t.more} →`}</Button>}
    </>
  );
}
