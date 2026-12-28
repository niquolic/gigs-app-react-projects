import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Messages } from "../../lib/messages";
import { localizedPath } from "../../lib/public-paths";
import { SITE_NAME } from "../../lib/site";
import Container from "./container";
import Logo from "./logo";

/**
 * Bottom of every page. The law asks for each of these links to stay easy to find. The one to withdraw is only for
 * members who still can: the others would find a closed page. Those who are logged out have it in the email that
 * confirms their subscription, and in the terms.
 */
export default function SiteFooter({ language, labels, withdrawable = false }: { language: AppLanguage; labels: Messages; withdrawable?: boolean }) {
  const links = [
    { href: "/legal/notice", label: labels.legalNotice },
    { href: "/legal/terms", label: labels.legalTerms },
    { href: "/legal/privacy", label: labels.legalPrivacy },
    { href: "/dashboard/subscription/cancel", label: labels.cancelContract },
    ...(withdrawable ? [{ href: "/dashboard/subscription/withdraw", label: labels.withdrawContract }] : []),
  ];
  return (
    <footer className="on-page bg-page">
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-7">
        <Logo href={localizedPath("/", language)} />
        <nav aria-label={labels.legalNav}><ul className="flex flex-wrap gap-x-5">{links.map(({ href, label }) => <li key={href}><Link className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:decoration-3" href={localizedPath(href, language)}>{label}</Link></li>)}</ul></nav>
        <span className="type-print text-sm">© {new Date().getFullYear()} {SITE_NAME}</span>
      </Container>
    </footer>
  );
}
