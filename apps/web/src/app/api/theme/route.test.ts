// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { PUT } from "./route";

const choose = (body: string, headers: Record<string, string> = {}) =>
  PUT(new NextRequest("http://localhost/api/theme", { method: "PUT", body, headers: { host: "localhost", ...headers } }));

it("keeps the theme on this browser", async () => {
  const response = await choose('{"theme":"dark"}', { origin: "http://localhost" });
  expect(response.status).toBe(204);
  expect(response.cookies.get("showmory_theme")).toMatchObject({ value: "dark", httpOnly: true, path: "/" });
});

it("refuses anything else, and other sites", async () => {
  expect((await choose('{"theme":"neon"}')).status).toBe(400);
  expect((await choose("not json")).status).toBe(400);
  expect((await choose('{"theme":"dark"}', { origin: "https://elsewhere.test" })).status).toBe(403);
});
