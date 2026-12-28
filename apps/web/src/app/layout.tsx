import type { Metadata, Viewport } from "next";
import { Archivo, Sometype_Mono } from "next/font/google";
import { publicMessages } from "../lib/public-messages";
import { requestLanguage } from "../lib/request-language";
import { requestTheme } from "../lib/request-theme";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--font-archivo" });
const sometype = Sometype_Mono({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-sometype" });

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
/** Colour of the browser around the page: the ground of globals.css. */
const GROUND = { light: "#ffffff", dark: "#14121a" };

export async function generateViewport(): Promise<Viewport> {
  const theme = await requestTheme();
  return { themeColor: GROUND[theme], colorScheme: theme };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang={await requestLanguage()} data-theme={await requestTheme()} className={`${archivo.variable} ${sometype.variable}`}><body>{children}</body></html>;
}
