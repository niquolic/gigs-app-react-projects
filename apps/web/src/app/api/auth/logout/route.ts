import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { isCrossOrigin } from "@/lib/request-origin";
import { BACKEND_URL, SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/backend";

export async function POST(request: NextRequest) {
  if (isCrossOrigin(request)) return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await fetch(`${BACKEND_URL}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      // Always clear the browser session, even if revocation is temporarily unavailable.
    }
  }
  // Relative redirect: request.url holds the container address, not the public one.
  const response = new NextResponse(null, { status: 303, headers: { Location: "/" } });
  response.cookies.set(SESSION_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return response;
}
