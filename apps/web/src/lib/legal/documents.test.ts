import { expect, it, vi } from "vitest";
import { LEGAL_DOCUMENTS, isLegalName, legalDocument } from "./documents";

vi.mock("server-only", () => ({}));

it("has the same sections in both languages", () => {
  for (const name of LEGAL_DOCUMENTS) {
    const [french, english] = (["fr", "en"] as const).map((language) => legalDocument(name, language));
    expect(english.sections).toHaveLength(french.sections.length);
    expect(french.sections.length).toBeGreaterThan(0);
  }
});

it("only links to this site and to safe addresses", () => {
  const targets = LEGAL_DOCUMENTS.flatMap((name) => (["fr", "en"] as const).flatMap((language) =>
    [...JSON.stringify(legalDocument(name, language)).matchAll(/\]\(([^)]*)\)/g)].map(([, target]) => target)));
  expect(targets.length).toBeGreaterThan(0);
  for (const target of targets) expect(target).toMatch(/^(\/[a-z]|https:\/\/|mailto:)/);
});

it("knows its documents only", () => {
  expect(isLegalName("terms")).toBe(true);
  expect(isLegalName("constructor")).toBe(false);
});
