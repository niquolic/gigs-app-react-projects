import { requestLanguage, translatedMetadata } from "../lib/request-language";
import CenteredPage from "./ui/centered-page";
import NotFoundCard from "./ui/not-found-card";

export const generateMetadata = translatedMetadata((t) => ({ title: t.notFoundTitle }));

export default async function NotFound() {
  const language = await requestLanguage();
  return <CenteredPage language={language} band="pink"><NotFoundCard language={language} home="/" /></CenteredPage>;
}
