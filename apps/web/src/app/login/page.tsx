import type { Metadata } from "next";
import { publicMetadata } from "../../lib/public-metadata";
import { publicMessages } from "../../lib/public-messages";
import { requestLanguage } from "../../lib/request-language";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

type LoginProps = { searchParams: Promise<{ notice?: string | string[]; next?: string | string[] }> };

export async function generateMetadata({ searchParams }: LoginProps): Promise<Metadata> {
  const language = await requestLanguage();
  const page = publicMetadata({ path: "/login", language, ...publicMessages[language].login.metadata });
  const { notice, next } = await searchParams;
  // Reached from a private page: its address must not be shown by search engines.
  return notice || next ? { ...page, robots: { index: false, follow: false } } : page;
}

export default async function Login({ searchParams }: LoginProps) {
  const { notice, next: requested } = await searchParams;
  const next = returnPath(requested);
  const language = await requestLanguage();
  const { notices, membersOnly } = publicMessages[language].login;
  return <AuthPage mode="login" language={language} notice={typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice] : next?.startsWith("/u/") ? membersOnly : undefined} next={next} />;
}
