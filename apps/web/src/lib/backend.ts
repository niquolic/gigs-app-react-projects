import "server-only";

/** Address of the backend, known by the server routes only. */
export const BACKEND_URL = (process.env.GIGS_API_URL || "https://springboot-backend-513726246973.europe-west1.run.app").replace(/\/$/, "");

const SESSION_DAYS = 30;
const DAY = 60 * 60 * 24;

export const SESSION_COOKIE = "gigs_token";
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
export const DEVICE_COOKIE = "gigs_device";
export const DEVICE_HEADER = "X-Device-Token";
export const DEVICE_COOKIE_OPTIONS = { ...SESSION_COOKIE_OPTIONS, path: "/api/auth/login", maxAge: DAY * 365 } as const;
