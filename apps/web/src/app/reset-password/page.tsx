import type { Metadata } from "next";
import { messages } from "../../lib/messages";
import ResetPasswordForm from "../ui/reset-password-form";
import LinkPage, { languageFrom, type LanguageSearchParams } from "../ui/link-page";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ResetPassword({ searchParams }: { searchParams: LanguageSearchParams }) {
  const language = await languageFrom(searchParams);
  const t = messages[language];
  return <LinkPage language={language} title={t.resetTitle} text={t.resetText}><ResetPasswordForm language={language} /></LinkPage>;
}
