// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

const session = vi.hoisted(() => ({ token: undefined as string | undefined }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (session.token ? { value: session.token } : undefined) }) }));

const upstream = vi.fn<typeof fetch>();
const call = (method: "GET" | "POST", path: string, headers: Record<string, string> = {}) =>
  (method === "GET" ? GET : POST)(
    new NextRequest(`http://localhost/api/backend/${path}`, { method, headers, ...(method === "POST" ? { body: "{}" } : {}) }),
    { params: Promise.resolve({ path: path.split("/") }) },
  );
const forwardedHeaders = () => new Headers(upstream.mock.calls[0][1]?.headers);

beforeEach(() => {
  session.token = undefined;
  upstream.mockReset().mockImplementation(async () => new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", upstream);
});

it("refuses private routes without a session", async () => {
  expect((await call("GET", "user/account")).status).toBe(401);
  expect((await call("POST", "user/delete")).status).toBe(401);
  expect((await call("POST", "gigs/import")).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});

it("adds the session to private routes", async () => {
  session.token = "jwt";
  expect((await call("GET", "user/account")).status).toBe(204);
  expect(forwardedHeaders().get("Authorization")).toBe("Bearer jwt");
});

it("opens the routes of forgotten passwords, without forwarding the session", async () => {
  session.token = "jwt";
  for (const path of ["password/forgot", "password/reset", "email/confirm"]) expect((await call("POST", path)).status).toBe(204);
  expect(forwardedHeaders().has("Authorization")).toBe(false);
});

it("keeps the profiles for people who are logged in", async () => {
  expect((await call("GET", "profiles")).status).toBe(401);
  expect((await call("GET", "profiles/gigs")).status).toBe(401);
  session.token = "jwt";
  expect((await call("GET", "profiles")).status).toBe(204);
  expect(forwardedHeaders().get("Authorization")).toBe("Bearer jwt");
});

it("opens what the subscription brings: the server checks it", async () => {
  session.token = "jwt";
  for (const path of ["insights", "recap", "recap/gigs", "story", "gigs/export"]) expect((await call("GET", path)).status).toBe(204);
});

it("refuses unknown routes, wrong methods and other sites", async () => {
  session.token = "jwt";
  expect((await call("GET", "actuator/env")).status).toBe(404);
  expect((await call("GET", "user/delete")).status).toBe(404);
  expect((await call("GET", "gigs/import")).status).toBe(404);
  expect((await call("POST", "user/delete", { origin: "https://evil.example" })).status).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
