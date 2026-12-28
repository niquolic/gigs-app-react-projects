import type { Metadata, Viewport } from "next";
import { Archivo, Sometype_Mono } from "next/font/google";
import { linkPreview } from "../lib/public-metadata";
import { publicMessages } from "../lib/public-messages";
import { requestLanguage } from "../lib/request-language";
import { requestTheme } from "../lib/request-theme";
import { SITE_NAME, SITE_URL } from "../lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--font-archivo" });
const sometype = Sometype_Mono({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-sometype" });

export async function generateMetadata(): Promise<Metadata> {
  const language = await requestLanguage();
  const { title, description } = publicMessages[language].site;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    appleWebApp: { title: SITE_NAME },
    ...linkPreview(language, { title, description }),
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
