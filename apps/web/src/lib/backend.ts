import "server-only";

/** Address of the backend, known by the server routes only. */
export const BACKEND_URL = (process.env.GIGS_API_URL || "https://springboot-backend-513726246973.europe-west1.run.app").replace(/\/$/, "");

const SESSION_DAYS = 30;

export const SESSION_COOKIE = "gigs_token";
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * SESSION_DAYS,
} as const;
