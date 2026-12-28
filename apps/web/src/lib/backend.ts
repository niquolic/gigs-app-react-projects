import "server-only";
import type { NextRequest } from "next/server";

/** Address of the backend, known by the server routes only. */
export const BACKEND_URL = (process.env.GIGS_API_URL || "https://springboot-backend-513726246973.europe-west1.run.app").replace(/\/$/, "");

const SESSION_DAYS = 30;
const DAY = 60 * 60 * 24;

export const SESSION_COOKIE = "showmory_token";
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: DAY * SESSION_DAYS,
} as const;

/**
 * Tells the backend that someone already logged in here: strangers who type wrong passwords elsewhere cannot
 * block this browser. It does not open a session, and it stays after a logout.
 */
export const DEVICE_COOKIE = "showmory_device";
export const DEVICE_HEADER = "X-Device-Token";
export const DEVICE_COOKIE_OPTIONS = { ...SESSION_COOKIE_OPTIONS, path: "/api/auth/login", maxAge: DAY * 365 } as const;

/**
 * Tells the backend the address of the visitor, so that it can limit the requests of each one: it only sees this
 * server. The secret, the same on both sides, proves that the address comes from here. Without it, nothing is sent.
 */
export function visitorHeaders(request: NextRequest): Record<string, string> {
  const secret = process.env.PROXY_SECRET;
  // Cloud Run adds the real address at the end. What comes before was written by the visitor.
  const address = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return secret && address ? { "X-Proxy-Secret": secret, "X-Visitor-Address": address } : {};
}
