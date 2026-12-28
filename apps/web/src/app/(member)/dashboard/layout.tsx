import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SESSION_COOKIE } from "../../../lib/backend";
import { PATH_HEADER } from "../../../lib/language";
import { returnPath, withReturnPath } from "../../../lib/return-path";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!(await cookies()).has(SESSION_COOKIE)) redirect(withReturnPath("/login", returnPath((await headers()).get(PATH_HEADER))));
  return children;
}
