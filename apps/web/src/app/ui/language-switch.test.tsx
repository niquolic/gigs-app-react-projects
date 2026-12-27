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
