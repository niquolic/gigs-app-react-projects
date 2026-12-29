import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { stubBackend, type Reply } from "../../../test/backend";
import { messages } from "../../lib/messages";
import DashboardShell, { useDashboard } from "./dashboard-shell";

const t = messages.fr;
const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
const downloadWorkbook = vi.hoisted(() => vi.fn());
vi.mock("../../lib/xlsx-writer", async (load) => ({ ...await load<object>(), downloadWorkbook }));
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => "/dashboard" }));

const preferences = { language: "fr", currency: "EUR", theme: "light" };
let replies: Record<string, Reply>;

beforeEach(() => {
  router.refresh.mockReset(); downloadWorkbook.mockReset();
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

it.each([["shows", true], ["hides", false]])("%s the link to withdraw when withdrawable is %s", async (_, withdrawable) => {
  replies["GET /subscription"] = { body: { available: true, premium: true, offers: [], currencies: ["EUR"], current: { plan: "MONTHLY", amount: 199, currency: "EUR", status: "active", renewsAt: "2027-01-28T10:00:00Z", endsAt: null, withdrawable } } };
  stubBackend(replies);
  await openShell();
  expect(screen.queryAllByRole("link", { name: t.withdrawContract })).toHaveLength(withdrawable ? 1 : 0);
  expect(screen.getByRole("link", { name: t.cancelContract })).toBeTruthy();
});

const GIG = { id: "1", bands: ["Muse"], date: "2024-05-04", city: "Lille", country: "France", venue: "Le Splendid", price: 30 };
const subscription = (premium: boolean) => ({ body: { available: true, premium, offers: [], currencies: ["EUR"], current: null } });

function EndSubscription() {
  const { showSubscription } = useDashboard();
  return <button onClick={() => showSubscription({ available: true, premium: false, offers: [], currencies: ["EUR"], current: null })}>end</button>;
}

it("goes back to the free theme when the subscription ends", async () => {
  Object.assign(replies, { "GET /user/preferences": { body: { ...preferences, theme: "retro" } }, "GET /subscription": subscription(true) });
  stubBackend(replies);
  render(<DashboardShell language="fr" theme="retro"><EndSubscription /></DashboardShell>);
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("retro"));
  await userEvent.click(screen.getByRole("button", { name: "end" }));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("light"));
});

it("exports the gigs of a subscriber, from the server", async () => {
  Object.assign(replies, { "GET /getGigsByUserId": { body: [GIG] }, "GET /subscription": subscription(true), "GET /gigs/export": { body: [GIG] } });
  const calls = stubBackend(replies);
  await openShell();
  await userEvent.click(screen.getByRole("button", { name: t.exportGigs }));
  expect(await screen.findByText(t.exported)).toBeTruthy();
  expect(calls.at(-1)?.route).toBe("GET /gigs/export");
  expect(downloadWorkbook).toHaveBeenCalledOnce();
});

it("keeps the export for subscribers", async () => {
  Object.assign(replies, { "GET /getGigsByUserId": { body: [GIG] }, "GET /subscription": subscription(false) });
  stubBackend(replies);
  await openShell();
  expect((screen.getByRole("button", { name: t.exportGigs }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(t.exportPremium)).toBeTruthy();
});

it("says so when the server refuses the export: the subscription ended meanwhile", async () => {
  Object.assign(replies, { "GET /getGigsByUserId": { body: [GIG] }, "GET /subscription": subscription(true), "GET /gigs/export": { status: 403, body: { code: "SUBSCRIPTION_REQUIRED" } } });
  stubBackend(replies);
  await openShell();
  await userEvent.click(screen.getByRole("button", { name: t.exportGigs }));
  expect(await screen.findByText(t.exportPremium)).toBeTruthy();
  expect(downloadWorkbook).not.toHaveBeenCalled();
});
