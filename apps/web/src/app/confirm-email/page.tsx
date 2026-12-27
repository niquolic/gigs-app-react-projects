import type { Metadata } from "next";
import { messages } from "../../lib/messages";
import ConfirmEmailButton from "../ui/confirm-email-button";
import LinkPage, { languageFrom, type LanguageSearchParams } from "../ui/link-page";

export const metadata: Metadata = { title: "Confirmer mon adresse", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ConfirmEmail({ searchParams }: { searchParams: LanguageSearchParams }) {
  const language = await languageFrom(searchParams);
  const t = messages[language];
  return <LinkPage language={language} title={t.confirmEmailTitle} text={t.confirmEmailText}><ConfirmEmailButton language={language} /></LinkPage>;
}
