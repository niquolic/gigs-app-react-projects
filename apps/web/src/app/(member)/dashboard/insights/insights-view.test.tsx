import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { Insights } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import InsightsView from "./insights-view";

const t = messages.fr;
const dashboard = { gigs: [{ date: "2024-05-02" }], version: 1, preferences: { language: "fr", currency: "EUR" }, t };
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard }));

const INSIGHTS: Insights = {
  months: Array(12).fill(1), weekdays: Array(7).fill(1), longestMonthStreak: 4, newBandsPerYear: [{ year: 2024, count: 1 }],
  bestRatedBands: [{ band: "Muse", average: 4.75, count: 2 }], topCities: [{ city: "Lille", country: "France", count: 2 }], spendingPerYear: [{ year: 2024, total: 80 }], averagePrice: null, mostExpensiveGig: null,
};

it("shows the ratings by artist, and copes with free gigs only", async () => {
  stubBackend({ "GET /insights": { body: INSIGHTS } });
  render(<InsightsView />);
  expect((await screen.findByRole("link", { name: "Muse" })).closest("li")?.textContent).toContain("4,8");
  expect(screen.getByText("Lille")).toBeTruthy();
  expect(screen.getAllByText("–")).toHaveLength(2);
});

it("invites the others to subscribe", async () => {
  stubBackend({ "GET /insights": { status: 403, body: { code: "SUBSCRIPTION_REQUIRED" } } });
  render(<InsightsView />);
  expect(await screen.findByRole("link", { name: t.seeSubscription })).toBeTruthy();
});
