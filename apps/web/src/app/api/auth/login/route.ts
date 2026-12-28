import { NextRequest, NextResponse } from "next/server";
import { isCrossOrigin } from "@/lib/request-origin";
import { BACKEND_URL, DEVICE_COOKIE, DEVICE_COOKIE_OPTIONS, DEVICE_HEADER, SESSION_COOKIE, SESSION_COOKIE_OPTIONS, visitorHeaders } from "@/lib/backend";

export async function POST(request: NextRequest) {
  if (isCrossOrigin(request)) {
    return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  }
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("login" in body) || !("password" in body) ||
        typeof body.login !== "string" || typeof body.password !== "string" ||
        !body.login.trim() || !body.password) {
      return NextResponse.json({ message: "Login and password are required." }, { status: 400 });
    }
    const device = request.cookies.get(DEVICE_COOKIE)?.value;
    const upstream = await fetch(`${BACKEND_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/plain", ...visitorHeaders(request), ...(device ? { [DEVICE_HEADER]: device } : {}) },
      body: JSON.stringify({ login: body.login.trim(), password: body.password }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const token = (await upstream.text()).trim();
    if (upstream.status === 429) return NextResponse.json({ code: "TOO_MANY_ATTEMPTS" }, { status: 429 });
    // The backend does not say whether the login exists: every refusal is about the pair.
    if (upstream.status >= 400 && upstream.status < 500) return NextResponse.json({ code: "INVALID_CREDENTIALS" }, { status: 401 });
    if (!upstream.ok || !token) return NextResponse.json({ code: "SERVER_UNAVAILABLE" }, { status: 503 });
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS);
    const newDevice = upstream.headers.get(DEVICE_HEADER);
    if (newDevice) response.cookies.set(DEVICE_COOKIE, newDevice, DEVICE_COOKIE_OPTIONS);
    return response;
  } catch {
    return NextResponse.json({ code: "SERVER_UNAVAILABLE" }, { status: 503 });
  }
}
