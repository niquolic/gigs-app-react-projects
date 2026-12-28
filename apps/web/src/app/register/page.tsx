import type { Metadata } from "next";
import { publicMetadata } from "../../lib/public-metadata";
import { publicMessages } from "../../lib/public-messages";
import { requestLanguage } from "../../lib/request-language";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

type RegisterProps = { searchParams: Promise<{ next?: string | string[] }> };

export async function generateMetadata({ searchParams }: RegisterProps): Promise<Metadata> {
  const language = await requestLanguage();
  const page = publicMetadata({ path: "/register", language, ...publicMessages[language].register.metadata });
  // Reached from a private page: its address must not be shown by search engines.
  return (await searchParams).next ? { ...page, robots: { index: false, follow: false } } : page;
}

export default async function Register({ searchParams }: RegisterProps) {
  return <AuthPage mode="register" language={await requestLanguage()} next={returnPath((await searchParams).next)} />;
}
