import { NextRequest, NextResponse } from "next/server";
import { isLanguage, LANGUAGE_COOKIE, LANGUAGE_COOKIE_OPTIONS } from "@/lib/language";
import { isCrossOrigin } from "@/lib/request-origin";

/** Keeps the language chosen on this browser. Set by the server: some browsers soon delete the cookies set by scripts. */
export async function PUT(request: NextRequest) {
  if (isCrossOrigin(request)) return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!isLanguage(body?.language)) return NextResponse.json({ message: "Unknown language." }, { status: 400 });
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(LANGUAGE_COOKIE, body.language, LANGUAGE_COOKIE_OPTIONS);
  return response;
}
