import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { stubBackend, type Reply } from "../../../test/backend";
import { messages } from "../../lib/messages";
import DashboardShell from "./dashboard-shell";

const t = messages.fr;
const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
const downloadWorkbook = vi.hoisted(() => vi.fn());
vi.mock("../../lib/xlsx-writer", async (load) => ({ ...await load<object>(), downloadWorkbook }));
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => "/dashboard" }));

const preferences = { language: "fr", currency: "EUR", theme: "light" };
let replies: Record<string, Reply>;

beforeEach(() => {
  router.refresh.mockReset();
  downloadWorkbook.mockReset();
  replies = {
    "GET /getGigsByUserId": { body: [] },
    "GET /user/preferences": { body: preferences },
    "GET /user/account": { status: 503, body: {} },
    "PUT /api/theme": {},
  };
});
afterEach(() => { delete document.documentElement.dataset.theme; });

const openShell = async () => {
  render(<DashboardShell language="fr" theme="light">page</DashboardShell>);
  await userEvent.click(await screen.findByRole("button", { name: t.account }));
};

it("follows the theme of the account, and keeps it on this browser", async () => {
  replies["GET /user/preferences"] = { body: { ...preferences, theme: "dark" } };
  const calls = stubBackend(replies);
  await openShell();
  expect(document.documentElement.dataset.theme).toBe("dark");
  await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  expect(calls.at(-1)).toEqual({ route: "PUT /api/theme", body: { theme: "dark" } });
});

it("saves the chosen theme with the other preferences", async () => {
  replies["PUT /user/preferences"] = { body: { ...preferences, theme: "dark" } };
  const calls = stubBackend(replies);
  await openShell();
  await userEvent.click(screen.getByLabelText(t.themeDark));
  expect(await screen.findByText(t.prefsSaved)).toBeTruthy();
  expect(calls.find(({ route }) => route === "PUT /user/preferences")?.body).toEqual({ ...preferences, theme: "dark" });
  expect(document.documentElement.dataset.theme).toBe("dark");
});

it("changes the language in the account, for the member and this browser", async () => {
  Object.assign(replies, { "PUT /user/preferences": { body: { ...preferences, language: "en" } }, "PUT /api/language": {} });
  const calls = stubBackend(replies);
  await openShell();
  await userEvent.selectOptions(screen.getByLabelText(t.language), "en");
  expect(await screen.findByText(messages.en.prefsSaved)).toBeTruthy();
  await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  expect(calls.find(({ route }) => route === "PUT /user/preferences")?.body).toEqual({ ...preferences, language: "en" });
  expect(calls.at(-1)).toEqual({ route: "PUT /api/language", body: { language: "en" } });
});

it("goes back to the former theme when the choice cannot be saved", async () => {
  replies["PUT /user/preferences"] = { status: 503, body: {} };
  stubBackend(replies);
  await openShell();
  await userEvent.click(screen.getByLabelText(t.themeDark));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("light"));
  expect((screen.getByLabelText(t.themeLight) as HTMLInputElement).checked).toBe(true);
});

it("keeps subscription-only export unavailable during the free launch", async () => {
  const calls = stubBackend(replies);
  await openShell();

  const exportButton = screen.getByRole("button", { name: t.exportGigs }) as HTMLButtonElement;
  expect(exportButton.disabled).toBe(true);
  expect(screen.getByText(t.exportPremium)).toBeTruthy();
  expect(calls.some(({ route }) => route === "GET /subscription" || route === "GET /gigs/export")).toBe(false);

  await userEvent.click(exportButton);
  expect(downloadWorkbook).not.toHaveBeenCalled();
});
