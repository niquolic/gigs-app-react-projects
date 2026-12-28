// @vitest-environment node
import { expect, it, vi } from "vitest";
import { publicMetadata } from "./public-metadata";
import { GUIDES } from "./public-paths";
import { publicMessages } from "./public-messages";

vi.mock("server-only", () => ({}));

it("gives one address per language, and names the other one", () => {
  const { alternates, openGraph } = publicMetadata({ path: "/carnet-de-concerts", language: "en", title: "Title", description: "Text" });
  expect(alternates).toEqual({ canonical: "/en/concert-diary", languages: { fr: "/carnet-de-concerts", en: "/en/concert-diary", "x-default": "/carnet-de-concerts" } });
  expect(openGraph).toMatchObject({ url: "/en/concert-diary", locale: "en_GB", title: "Title" });
});

/** Beyond that, search engines cut the text. " | Showmory" is added to the titles of the guides. */
it.each(["fr", "en"] as const)("keeps the titles and descriptions short enough to be read whole (%s)", (language) => {
  const { site, guides } = publicMessages[language];
  const pages = [site, ...GUIDES.map((name) => ({ title: `${guides[name].metaTitle} | Showmory`, description: guides[name].description }))];
  for (const { title, description } of pages) {
    expect(title.length, title).toBeLessThanOrEqual(65);
    expect(description.length, description).toBeLessThanOrEqual(160);
  }
  expect(new Set(pages.map(({ title }) => title)).size).toBe(pages.length);
});
