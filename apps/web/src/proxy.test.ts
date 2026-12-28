// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { proxy } from "./proxy";

const visit = (path: string, headers: Record<string, string> = {}) => {
  const response = proxy(new NextRequest(`http://localhost${path}`, { headers }));
  return { language: response.headers.get("x-middleware-request-x-gigs-language"), kept: response.cookies.get("showmory_language")?.value };
};

it("follows the browser of a new visitor, without keeping anything", () => {
  expect(visit("/", { "accept-language": "en-US" })).toEqual({ language: "en", kept: undefined });
});

it("prefers the choice of the visitor to the browser", () => {
  expect(visit("/login", { "accept-language": "en-US", cookie: "showmory_language=fr" })).toEqual({ language: "fr", kept: undefined });
});

it("prefers the language of a link to everything, and keeps it for the next pages", () => {
  expect(visit("/reset-password?lang=en", { cookie: "showmory_language=fr" })).toEqual({ language: "en", kept: "en" });
});

it("reads the language of a public address, and answers with the right page", () => {
  const response = proxy(new NextRequest("http://localhost/en/concert-diary", { headers: { "accept-language": "fr", cookie: "showmory_language=fr" } }));
  expect(response.headers.get("x-middleware-request-x-gigs-language")).toBe("en");
  expect(response.headers.get("x-middleware-rewrite")).toBe("http://localhost/carnet-de-concerts");
  expect(visit("/importer-ses-concerts", { "accept-language": "en" })).toEqual({ language: "fr", kept: "fr" });
});

it("ignores unknown languages, and a header sent by the visitor", () => {
  expect(visit("/?lang=xx", { "accept-language": "fr", cookie: "showmory_language=<script>", "x-gigs-language": "en" })).toEqual({ language: "fr", kept: undefined });
});

it("tells the page its own address, whatever the visitor sends", () => {
  const response = proxy(new NextRequest("http://localhost/dashboard/subscription/cancel?lang=fr", { headers: { "x-gigs-path": "/u/other" } }));
  expect(response.headers.get("x-middleware-request-x-gigs-path")).toBe("/dashboard/subscription/cancel");
});

it("only lets the scripts of this page run, with a new nonce each time", () => {
  const [first, second] = [1, 2].map(() => proxy(new NextRequest("http://localhost/")).headers.get("content-security-policy") ?? "");
  expect(first).toMatch(/script-src 'self' 'nonce-[\w-]{36}' 'strict-dynamic';/);
  expect(first).toContain("frame-ancestors 'none'");
  expect(first).not.toBe(second);
});
