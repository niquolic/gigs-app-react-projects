import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { browserLanguage, isLanguage, LANGUAGE_HEADER } from "./language";
import { messages, type Messages } from "./messages";

/** Language of the page being rendered on the server. */
export async function requestLanguage(): Promise<AppLanguage> {
  const received = await headers();
  const language = received.get(LANGUAGE_HEADER);
  return isLanguage(language) ? language : browserLanguage(received.get("accept-language"));
}

/** Metadata in the language of the visitor: `export const generateMetadata = translatedMetadata((t) => …)`. */
export const translatedMetadata = (build: (t: Messages) => Metadata) => async (): Promise<Metadata> => build(messages[await requestLanguage()]);
