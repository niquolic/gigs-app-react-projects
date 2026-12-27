import { NextRequest, NextResponse } from "next/server";
import { browserLanguage, isLanguage, LANGUAGE_COOKIE, LANGUAGE_COOKIE_OPTIONS, LANGUAGE_HEADER } from "./lib/language";

/**
 * Chooses the language of a page: "?lang=" (links of the emails and of the search engines), then the choice kept
 * in this browser, then the language of the browser.
 */
export function proxy(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("lang");
  const kept = request.cookies.get(LANGUAGE_COOKIE)?.value;
  const language = [asked, kept].find(isLanguage) ?? browserLanguage(request.headers.get("accept-language"));

  const headers = new Headers(request.headers);
  headers.set(LANGUAGE_HEADER, language);
  const response = NextResponse.next({ request: { headers } });
  // The next pages do not carry "?lang=".
  if (isLanguage(asked) && asked !== kept) response.cookies.set(LANGUAGE_COOKIE, asked, LANGUAGE_COOKIE_OPTIONS);
  return response;
}

export const config = { matcher: "/((?!api/|_next/|robots.txt|sitemap.xml).*)" };
