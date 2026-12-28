import { messages } from "../../lib/messages";
import { requestLanguage, translatedMetadata } from "../../lib/request-language";
import ConfirmEmailButton from "../ui/confirm-email-button";
import LinkPage from "../ui/link-page";

export const generateMetadata = translatedMetadata((t) => ({ title: t.confirmEmailSubmit, robots: { index: false, follow: false }, referrer: "no-referrer" }));

export default async function ConfirmEmail() {
  const language = await requestLanguage();
  const t = messages[language];
  return <LinkPage language={language} band="mint" title={t.confirmEmailTitle} text={t.confirmEmailText}><ConfirmEmailButton language={language} /></LinkPage>;
}
