import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { SESSION_COOKIE } from "../../lib/backend";
import { requestLanguage } from "../../lib/request-language";
import { requestTheme } from "../../lib/request-theme";
import DashboardShell from "./dashboard-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Shared by every page for members, so that moving between them does not load the space again. */
export default async function MemberLayout({ children }: { children: ReactNode }) {
  // Without a session, the layouts below redirect: each one knows where to come back after the login.
  return (await cookies()).has(SESSION_COOKIE) ? <DashboardShell language={await requestLanguage()} theme={await requestTheme()}>{children}</DashboardShell> : children;
}
