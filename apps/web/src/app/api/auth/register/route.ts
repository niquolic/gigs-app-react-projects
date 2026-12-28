import { NextRequest, NextResponse } from "next/server";
import { isLanguage } from "@/lib/language";
import { isCrossOrigin } from "@/lib/request-origin";
import { BACKEND_URL, visitorHeaders } from "@/lib/backend";

export async function POST(request: NextRequest) {
  if (isCrossOrigin(request)) {
    return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  }
  try {
    const data: unknown = await request.json();
    if (!data || typeof data !== "object" || !("login" in data) || !("password" in data) ||
        typeof data.login !== "string" || typeof data.password !== "string" ||
        !data.login.trim() || data.password.length < 8) {
      return NextResponse.json({ message: "A login and a password of at least 8 characters are required." }, { status: 400 });
    }
    const language = "language" in data && isLanguage(data.language) ? data.language : "en";
    const email = "email" in data && typeof data.email === "string" && data.email.trim() ? data.email.trim() : undefined;
    if (!email) return NextResponse.json({ message: "An email address is required." }, { status: 400 });
    const currency = "currency" in data && typeof data.currency === "string" && /^[A-Z]{3}$/.test(data.currency) ? data.currency : "EUR";
    const upstream = await fetch(`${BACKEND_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/plain", ...visitorHeaders(request) },
      body: JSON.stringify({ login: data.login.trim(), password: data.password, email, language, currency }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const message = await upstream.text();
    if (!upstream.ok) {
      let detail = message;
      let code: string | undefined;
      try {
        const problem = JSON.parse(message);
        code = problem.code;
        detail = problem.detail ?? problem.message ?? message;
      } catch { /* Plain-text backend error. */ }
      return NextResponse.json({ message: detail || "Registration failed.", code }, { status: upstream.status });
    }
    return NextResponse.json({ registered: true });
  } catch {
    return NextResponse.json({ code: "SERVER_UNAVAILABLE" }, { status: 503 });
  }
}
