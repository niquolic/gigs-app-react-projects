// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";

const upstream = vi.fn<typeof fetch>();
const login = (cookie?: string) => POST(new NextRequest("http://localhost/api/auth/login", {
  method: "POST", headers: cookie ? { cookie } : {}, body: JSON.stringify({ login: "alice", password: "correct-horse" }),
}));

beforeEach(() => { upstream.mockReset(); vi.stubGlobal("fetch", upstream); });

it("remembers this browser after a login, away from scripts", async () => {
  upstream.mockResolvedValue(new Response("jwt", { headers: { "X-Device-Token": "device" } }));
  const response = await login();
  expect(response.cookies.get("gigs_token")?.value).toBe("jwt");
  expect(response.cookies.get("gigs_device")).toMatchObject({ value: "device", httpOnly: true, path: "/api/auth/login" });
});

it("tells the backend that this browser is known", async () => {
  upstream.mockResolvedValue(new Response("jwt"));
  const response = await login("gigs_device=device");
  expect(new Headers(upstream.mock.calls[0][1]?.headers).get("X-Device-Token")).toBe("device");
  expect(response.cookies.get("gigs_device")).toBeUndefined();
});

it.each([[404, 401, "INVALID_CREDENTIALS"], [500, 503, "SERVER_UNAVAILABLE"]])("answers a code when the backend answers %i", async (received, status, code) => {
  upstream.mockResolvedValue(Response.json({ detail: "…" }, { status: received }));
  const response = await login();
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ code });
});
