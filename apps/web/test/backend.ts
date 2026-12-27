import { vi } from "vitest";

export type Reply = { status?: number; body?: unknown };

/** Replaces the network: one answer per "METHOD /path". A call that was not expected fails the test. */
export function stubBackend(replies: Record<string, Reply>) {
  const calls: { route: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit = {}) => {
    const route = `${init.method ?? "GET"} ${url.replace("/api/backend", "")}`;
    if (!(route in replies)) throw new Error(`Unexpected call: ${route}`);
    calls.push({ route, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const { status = 200, body } = replies[route];
    return body === undefined ? new Response(null, { status: 204 }) : Response.json(body, { status });
  }));
  return calls;
}
