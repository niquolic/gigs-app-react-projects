import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import { ButtonLink } from "./button";
import TicketCard from "./ticket-card";

export default function NotFoundCard({ language, home }: { language: AppLanguage; home: string }) {
  const t = messages[language];
  return <TicketCard mark="404" title={t.notFoundTitle} text={t.notFoundText}><ButtonLink className="w-full" size="large" href={home}>{t.backHome}</ButtonLink></TicketCard>;
}
