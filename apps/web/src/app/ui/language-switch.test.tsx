import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import LanguageSwitch from "./language-switch";

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

beforeEach(() => { router.replace.mockReset(); router.refresh.mockReset(); });
afterEach(() => { window.history.replaceState(null, "", "/"); });

it("keeps the choice, then shows the page again", async () => {
  window.history.replaceState(null, "", "/reset-password");
  const calls = stubBackend({ "PUT /api/language": {} });
  render(<LanguageSwitch language="fr" />);
  await userEvent.click(screen.getByRole("button", { name: "Read this page in English" }));
  await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  expect(calls[0].body).toEqual({ language: "en" });
  expect(router.replace).not.toHaveBeenCalled();
});

it("drops the language of a link, and only that", async () => {
  stubBackend({ "PUT /api/language": {} });
  window.history.replaceState(null, "", "/reset-password?lang=en&a=b#secret-token");
  render(<LanguageSwitch language="en" />);
  await userEvent.click(screen.getByRole("button", { name: "Lire cette page en français" }));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/reset-password?a=b#secret-token", { scroll: false }));
});

it.each([
  ["fr", "Read this page in English", "/carnet-de-concerts", "/en/concert-diary"],
  ["en", "Lire cette page en français", "/en/legal/terms", "/legal/terms"],
] as const)("opens the address of a public page in the other language (from %s)", async (language, name, from, to) => {
  stubBackend({ "PUT /api/language": {} });
  window.history.replaceState(null, "", from);
  render(<LanguageSwitch language={language} />);
  await userEvent.click(screen.getByRole("button", { name }));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith(to, { scroll: false }));
});
