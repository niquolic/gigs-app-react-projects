// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { proxy } from "./proxy";

const visit = (path: string, headers: Record<string, string> = {}) => {
  const response = proxy(new NextRequest(`http://localhost${path}`, { headers }));
  return { language: response.headers.get("x-middleware-request-x-gigs-language"), kept: response.cookies.get("gigs_language")?.value };
};

it("follows the browser of a new visitor, without keeping anything", () => {
  expect(visit("/", { "accept-language": "en-US" })).toEqual({ language: "en", kept: undefined });
});

it("prefers the choice of the visitor to the browser", () => {
  expect(visit("/login", { "accept-language": "en-US", cookie: "gigs_language=fr" })).toEqual({ language: "fr", kept: undefined });
});

it("prefers the language of a link to everything, and keeps it for the next pages", () => {
  expect(visit("/reset-password?lang=en", { cookie: "gigs_language=fr" })).toEqual({ language: "en", kept: "en" });
});

it("ignores unknown languages, and a header sent by the visitor", () => {
  expect(visit("/?lang=xx", { "accept-language": "fr", cookie: "gigs_language=<script>", "x-gigs-language": "en" })).toEqual({ language: "fr", kept: undefined });
});
