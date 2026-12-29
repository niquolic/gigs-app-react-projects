"use client";

import { messages } from "../lib/messages";
import Button from "./ui/button";
import CenteredPage from "./ui/centered-page";
import TicketCard from "./ui/ticket-card";

/**
 * Shown when a page crashes. The language is the one of the document: nothing else is sure to work here.
 * `retry` asks the server for the page again; `reset` would only draw the same failure.
 */
export default function ErrorPage({ retry }: { retry: () => void }) {
  const language = typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "fr";
  const t = messages[language];
  return (
    <CenteredPage language={language} band="red">
      <TicketCard title={t.crashTitle} text={t.crashText}><Button className="w-full" size="large" onClick={retry}>{t.retry}</Button></TicketCard>
    </CenteredPage>
  );
}
