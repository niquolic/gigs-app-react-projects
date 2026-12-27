import type { Metadata } from "next";
import { messages } from "../../lib/messages";
import ForgotPasswordForm from "../ui/forgot-password-form";
import LinkPage, { languageFrom, type LanguageSearchParams } from "../ui/link-page";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ForgotPassword({ searchParams }: { searchParams: LanguageSearchParams }) {
  const language = await languageFrom(searchParams);
  const t = messages[language];
  return <LinkPage language={language} title={t.forgotTitle} text={t.forgotText}><ForgotPasswordForm language={language} /></LinkPage>;
}
