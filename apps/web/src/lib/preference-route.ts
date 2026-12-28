import { NextRequest, NextResponse } from "next/server";
import { PREFERENCE_COOKIE_OPTIONS } from "./preference-cookie";
import { isCrossOrigin } from "./request-origin";

/** Route that keeps one choice on this browser. Set by the server: some browsers soon delete the cookies set by scripts. */
export const preferenceRoute = (name: "language" | "theme", cookie: string, isValid: (value: unknown) => value is string) => async (request: NextRequest) => {
  if (isCrossOrigin(request)) return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  const value: unknown = (await request.json().catch(() => null))?.[name];
  if (!isValid(value)) return NextResponse.json({ message: `Unknown ${name}.` }, { status: 400 });
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(cookie, value, PREFERENCE_COOKIE_OPTIONS);
  return response;
};
