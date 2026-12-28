import type { ReactNode } from "react";
import Container from "./container";
import Logo from "./logo";

/** Top of the pages for visitors: the logo, then what the page puts beside it. */
export default function VisitorHeader({ children }: { children: ReactNode }) {
  return <header><Container className="flex min-h-19 items-center justify-between gap-4 sm:min-h-21"><Logo href="/" /><div className="flex items-center gap-2 sm:gap-4">{children}</div></Container></header>;
}
