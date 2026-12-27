import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import LanguageSwitch from "./language-switch";
import Logo from "./logo";

/** Page made of a single card, under the logo. */
export default function CenteredPage({ language, children }: { language: AppLanguage; children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 py-12 text-slate-100">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between"><Logo href="/" dot /><LanguageSwitch language={language} /></div>
        {children}
      </div>
    </main>
  );
}
