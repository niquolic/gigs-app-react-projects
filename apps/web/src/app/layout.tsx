import type { Metadata, Viewport } from "next";
import { publicMessages } from "../lib/public-messages";
import { requestLanguage } from "../lib/request-language";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description, locale } = publicMessages[await requestLanguage()].site;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: title, template: "%s | Gigs" },
    description,
    applicationName: "Gigs",
    openGraph: { type: "website", siteName: "Gigs", title, description, locale },
    twitter: { card: "summary_large_image" },
  };
}
export const viewport: Viewport = { themeColor: "#080D19", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang={await requestLanguage()}><body>{children}</body></html>;
}
