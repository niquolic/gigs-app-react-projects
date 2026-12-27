import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import AuthCard from "./auth-card";
import { ButtonLink } from "./button";

export default function NotFoundCard({ language, home }: { language: AppLanguage; home: string }) {
  const t = messages[language];
  return <AuthCard eyebrow="404" title={t.notFoundTitle} text={t.notFoundText}><ButtonLink className="w-full" size="large" href={home}>{t.backHome}</ButtonLink></AuthCard>;
}
