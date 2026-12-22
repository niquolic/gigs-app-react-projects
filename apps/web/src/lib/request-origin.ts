import type { NextRequest } from "next/server";

/**
 * Rejects browser requests sent from another site. The comparison uses the Host header because
 * request.nextUrl.origin is the listening address (e.g. 0.0.0.0:8080) when running in a container.
 */
export function isCrossOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}
