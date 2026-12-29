import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isCrossOrigin } from "@/lib/request-origin";
import { BACKEND_URL, SESSION_COOKIE, visitorHeaders } from "@/lib/backend";

const ROUTES: Record<string, string[]> = {
  getGigsByUserId: ["GET"],
  getGigById: ["GET"],
  addGigToList: ["POST"],
  editGig: ["POST"],
  deleteGig: ["DELETE"],
  getStatsOfUser: ["GET"],
  getGigStats: ["GET"],
  getCountryRankingOfUser: ["GET"],
  getVenueStatsOfUser: ["GET"],
  getYearStatsOfUser: ["GET"],
  getGigsPerYearOfUser: ["GET"],
  getRatingStatsOfUser: ["GET"],
  insights: ["GET"],
  recap: ["GET"],
  "recap/gigs": ["GET"],
  story: ["GET"],
  map: ["GET"],
  "map/cities": ["GET"],
  "map/home": ["PUT", "DELETE"],
  "map/places": ["PUT"],
  subscription: ["GET"],
  "subscription/refresh": ["POST"],
  "subscription/checkout": ["POST"],
  "subscription/portal": ["POST"],
  "subscription/cancel": ["POST"],
  "subscription/resume": ["POST"],
  "subscription/withdraw": ["POST"],
  "gigs/export": ["GET"],
  "gigs/import": ["POST", "DELETE"],
  "suggestions/places": ["POST"],
  "suggestions/artists": ["GET"],
  "suggestions/venues": ["GET"],
  "suggestions/cities": ["GET"],
  "suggestions/countries": ["GET"],
  "user/preferences": ["GET", "PUT"],
  "user/account": ["GET"],
  "user/login": ["PUT"],
  "user/profile": ["PUT"],
  "user/email": ["PUT"],
  "user/email/resend": ["POST"],
  "user/delete": ["POST"],
  profiles: ["GET"],
  "profiles/gigs": ["GET"],
  members: ["GET"],
  follows: ["GET", "PUT", "DELETE"],
  feed: ["GET"],
  "feed/upcoming": ["GET"],
  concerts: ["GET"],
  artists: ["GET"],
  "artists/concerts": ["GET"],
  venues: ["GET"],
  "venues/concerts": ["GET"],
  "email/confirm": ["POST"],
  "password/forgot": ["POST"],
  "password/reset": ["POST"],
};
/** Used by people who are logged out: the session, if any, is not forwarded. */
const PUBLIC_ROUTES = new Set(["email/confirm", "password/forgot", "password/reset"]);

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const endpoint = path.join("/");
  if (!Object.hasOwn(ROUTES, endpoint) || !ROUTES[endpoint].includes(request.method)) {
    return NextResponse.json({ message: "Endpoint not found." }, { status: 404 });
  }
  if (request.method !== "GET") {
    if (isCrossOrigin(request)) {
      return NextResponse.json({ message: "Cross-origin request rejected." }, { status: 403 });
    }
  }
  const isPublic = PUBLIC_ROUTES.has(endpoint);
  const token = isPublic ? undefined : (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token && !isPublic) return NextResponse.json({ code: "SESSION_EXPIRED" }, { status: 401 });
  const upstreamUrl = new URL(`/${endpoint}`, BACKEND_URL);
  request.nextUrl.searchParams.forEach((value, key) => upstreamUrl.searchParams.append(key, value));
  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(isPublic ? visitorHeaders(request) : {}),
        ...(request.headers.get("content-type") ? { "Content-Type": request.headers.get("content-type")! } : {}),
        Accept: "application/json",
      },
      ...(request.method === "GET" || request.method === "DELETE" ? {} : { body: await request.text() }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const body = await upstream.text();
    return new NextResponse(body || null, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ code: "SERVER_UNAVAILABLE" }, { status: 503 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
