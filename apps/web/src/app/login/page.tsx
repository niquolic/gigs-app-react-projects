import type { Metadata } from "next";
import { publicMessages } from "../../lib/public-messages";
import { requestLanguage } from "../../lib/request-language";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

export async function generateMetadata(): Promise<Metadata> {
  return { ...publicMessages[await requestLanguage()].login.metadata, robots: { index: false, follow: false } };
}

export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string | string[]; next?: string | string[] }> }) {
  const { notice, next: requested } = await searchParams;
  const next = returnPath(requested);
  const language = await requestLanguage();
  const { notices, membersOnly } = publicMessages[language].login;
  return <AuthPage mode="login" language={language} notice={typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice] : next && membersOnly} next={next} />;
}
