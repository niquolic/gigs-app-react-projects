import Link from "next/link";
import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import AuthCard from "./auth-card";
import Logo from "./logo";

export type LanguageSearchParams = Promise<{ lang?: string | string[] }>;

/** The links of the emails carry the language of the user, who may be logged out. */
export const languageFrom = async (searchParams: LanguageSearchParams): Promise<AppLanguage> => ((await searchParams).lang === "en" ? "en" : "fr");

/** Centered page reached from an email or from the login page. */
export default function LinkPage({ language, title, text, children }: { language: AppLanguage; title: string; text: string; children: ReactNode }) {
  const t = messages[language];
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 py-12 text-slate-100" lang={language}>
      <div className="w-full max-w-md">
        <div className="mb-8 flex"><Logo href="/" dot /></div>
        <AuthCard eyebrow={t.account.toUpperCase()} title={title} text={text} footer={<Link className="font-bold text-indigo-300 hover:text-indigo-200" href="/login">{t.backToLogin}</Link>}>{children}</AuthCard>
      </div>
    </main>
  );
}
