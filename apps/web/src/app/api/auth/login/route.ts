import { NextRequest, NextResponse } from "next/server";
import { isCrossOrigin } from "@/lib/request-origin";
import { BACKEND_URL, SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/backend";

export async function POST(request: NextRequest) {
  if (isCrossOrigin(request)) {
    return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
  }
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("login" in body) || !("password" in body) ||
        typeof body.login !== "string" || typeof body.password !== "string" ||
        !body.login.trim() || !body.password) {
      return NextResponse.json({ message: "Renseigne ton identifiant et ton mot de passe." }, { status: 400 });
    }
    const upstream = await fetch(`${BACKEND_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/plain" },
      body: JSON.stringify({ login: body.login.trim(), password: body.password }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const token = (await upstream.text()).trim();
    if (upstream.status === 429) return NextResponse.json({ code: "TOO_MANY_ATTEMPTS" }, { status: 429 });
    if (!upstream.ok || !token) {
      return NextResponse.json({ message: upstream.ok ? "La connexion a échoué." : "Identifiant ou mot de passe incorrect." }, { status: upstream.status || 401 });
    }
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch {
    return NextResponse.json({ message: "Le serveur est momentanément indisponible." }, { status: 503 });
  }
}
