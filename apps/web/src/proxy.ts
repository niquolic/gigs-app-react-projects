import { NextRequest, NextResponse } from "next/server";
import { browserLanguage, isLanguage, LANGUAGE_COOKIE, LANGUAGE_HEADER, PATH_HEADER } from "./lib/language";
import { PREFERENCE_COOKIE_OPTIONS } from "./lib/preference-cookie";
import { readAddress } from "./lib/public-paths";
import { contentSecurityPolicy } from "./lib/security-headers";

/**
 * Chooses the language of a page: its address ("/en/…", for the search engines), "?lang=" (links of the emails), then
 * the choice kept in this browser, then the language of the browser. Also says which scripts the page can run.
 */
export function proxy(request: NextRequest) {
  const { path, language: addressed } = readAddress(request.nextUrl.pathname);
  const asked = addressed ?? request.nextUrl.searchParams.get("lang");
  const kept = request.cookies.get(LANGUAGE_COOKIE)?.value;
  const language = [asked, kept].find(isLanguage) ?? browserLanguage(request.headers.get("accept-language"));

  const headers = new Headers(request.headers);
  headers.set(LANGUAGE_HEADER, language);
  headers.set(PATH_HEADER, path);
  // Next.js reads the nonce there, and writes it on its own scripts.
  const policy = contentSecurityPolicy(crypto.randomUUID(), process.env.NODE_ENV === "development");
  headers.set("Content-Security-Policy", policy);
  // The address of the visitor does not change: only the file that answers.
  const file = request.nextUrl.clone();
  file.pathname = path;
  const response = path === request.nextUrl.pathname ? NextResponse.next({ request: { headers } }) : NextResponse.rewrite(file, { request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  // The next pages may not say it again.
  if (isLanguage(asked) && asked !== kept) response.cookies.set(LANGUAGE_COOKIE, asked, PREFERENCE_COOKIE_OPTIONS);
  return response;
}

export const config = { matcher: "/((?!api/|_next/|robots.txt|sitemap.xml).*)" };
