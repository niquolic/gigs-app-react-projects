import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import { BANDS, type Band } from "../../lib/tones";
import LanguageSwitch from "./language-switch";
import SiteFooter from "./site-footer";
import VisitorHeader from "./visitor-header";

/** Page made of a single ticket, on a coloured ground. */
export default function CenteredPage({ language, band, children }: { language: AppLanguage; band: Band; children: ReactNode }) {
  return (
    <div className={`on-color flex min-h-screen flex-col bg-band ${BANDS[band]}`}>
      <VisitorHeader language={language}><LanguageSwitch language={language} /></VisitorHeader>
      <main className="mx-auto w-full max-w-xl flex-1 content-center px-4.5 pb-20 pt-8">{children}</main>
      <SiteFooter language={language} labels={messages[language]} />
    </div>
  );
}
