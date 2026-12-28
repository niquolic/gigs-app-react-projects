// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "session" }) }) }));

const logout = (origin: string) => POST(new NextRequest("http://localhost/api/auth/logout", { method: "POST", headers: { origin, host: "localhost" } }));

it("closes the session and clears the cookie", async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetch);
  const response = await logout("http://localhost");
  expect(response.status).toBe(303);
  expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  expect(fetch).toHaveBeenCalledOnce();
});

it("cannot be asked by another site", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect((await logout("https://evil.test")).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});
