import Link from "next/link";
import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import type { Band } from "../../lib/tones";
import CenteredPage from "./centered-page";
import TicketCard from "./ticket-card";

/** Centered page reached from an email or from the login page. */
export default function LinkPage({ language, band, title, text, children }: { language: AppLanguage; band: Band; title: string; text: string; children: ReactNode }) {
  return (
    <CenteredPage language={language} band={band}>
      <TicketCard title={title} text={text} footer={<Link className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-3" href="/login">{messages[language].backToLogin}</Link>}>{children}</TicketCard>
    </CenteredPage>
  );
}
