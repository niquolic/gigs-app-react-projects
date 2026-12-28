import { messages } from "../../lib/messages";
import { requestLanguage, translatedMetadata } from "../../lib/request-language";
import ForgotPasswordForm from "../ui/forgot-password-form";
import LinkPage from "../ui/link-page";

export const generateMetadata = translatedMetadata((t) => ({ title: t.forgotPageTitle, robots: { index: false, follow: false }, referrer: "no-referrer" }));

export default async function ForgotPassword() {
  const language = await requestLanguage();
  const t = messages[language];
  return <LinkPage language={language} band="yellow" title={t.forgotTitle} text={t.forgotText}><ForgotPasswordForm language={language} /></LinkPage>;
}
