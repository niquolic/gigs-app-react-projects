import Link from "next/link";
import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import AuthCard from "./auth-card";
import CenteredPage from "./centered-page";

/** Centered page reached from an email or from the login page. */
export default function LinkPage({ language, title, text, children }: { language: AppLanguage; title: string; text: string; children: ReactNode }) {
  const t = messages[language];
  return (
    <CenteredPage language={language}>
      <AuthCard eyebrow={t.account.toUpperCase()} title={title} text={text} footer={<Link className="font-bold text-indigo-300 hover:text-indigo-200" href="/login">{t.backToLogin}</Link>}>{children}</AuthCard>
    </CenteredPage>
  );
}
