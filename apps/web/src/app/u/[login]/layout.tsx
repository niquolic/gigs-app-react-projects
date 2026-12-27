import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SESSION_COOKIE } from "../../../lib/backend";
import { profilePath, returnPath, withReturnPath } from "../../../lib/return-path";
import DashboardShell from "../../dashboard/dashboard-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Profiles are for members. Strangers log in first, whether the profile exists or not. */
export default async function ProfileLayout({ children, params }: { children: ReactNode; params: Promise<{ login: string }> }) {
  if (!(await cookies()).has(SESSION_COOKIE)) redirect(withReturnPath("/login", returnPath(profilePath((await params).login))));
  return <DashboardShell>{children}</DashboardShell>;
}
