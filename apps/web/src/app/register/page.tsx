import type { Metadata } from "next";
import { publicMessages } from "../../lib/public-messages";
import { requestLanguage } from "../../lib/request-language";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

export async function generateMetadata(): Promise<Metadata> {
  return { ...publicMessages[await requestLanguage()].register.metadata, robots: { index: false, follow: false } };
}

export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AuthPage mode="register" language={await requestLanguage()} next={returnPath((await searchParams).next)} />;
}
