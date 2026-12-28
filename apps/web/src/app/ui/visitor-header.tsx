import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { localizedPath } from "../../lib/public-paths";
import Container from "./container";
import Logo from "./logo";

/** Top of the pages for visitors: the logo, then what the page puts beside it. */
export default function VisitorHeader({ language, children }: { language: AppLanguage; children: ReactNode }) {
  return <header><Container className="flex min-h-19 items-center justify-between gap-2 sm:min-h-21 sm:gap-4"><Logo href={localizedPath("/", language)} /><div className="flex items-center gap-2 sm:gap-4">{children}</div></Container></header>;
}
