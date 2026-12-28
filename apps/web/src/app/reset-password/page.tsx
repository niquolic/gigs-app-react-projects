import { messages } from "../../lib/messages";
import { requestLanguage, translatedMetadata } from "../../lib/request-language";
import ResetPasswordForm from "../ui/reset-password-form";
import LinkPage from "../ui/link-page";

export const generateMetadata = translatedMetadata((t) => ({ title: t.resetTitle, robots: { index: false, follow: false }, referrer: "no-referrer" }));

export default async function ResetPassword() {
  const language = await requestLanguage();
  const t = messages[language];
  return <LinkPage language={language} band="sky" title={t.resetTitle} text={t.resetText}><ResetPasswordForm language={language} /></LinkPage>;
}
