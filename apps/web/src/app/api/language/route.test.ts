// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { PUT } from "./route";

const choose = (body: string, headers: Record<string, string> = {}) =>
  PUT(new NextRequest("http://localhost/api/language", { method: "PUT", body, headers: { host: "localhost", ...headers } }));

it("keeps the language on this browser", async () => {
  const response = await choose('{"language":"en"}', { origin: "http://localhost" });
  expect(response.status).toBe(204);
  expect(response.cookies.get("showmory_language")).toMatchObject({ value: "en", httpOnly: true, path: "/" });
});

it("refuses anything else, and other sites", async () => {
  expect((await choose('{"language":"xx"}')).status).toBe(400);
  expect((await choose("not json")).status).toBe(400);
  expect((await choose('{"language":"en"}', { origin: "https://elsewhere.test" })).status).toBe(403);
});
