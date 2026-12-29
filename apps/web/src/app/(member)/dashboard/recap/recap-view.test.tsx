import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { Recap } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import RecapView from "./recap-view";

const t = messages.fr;
const dashboard = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard.current }));

const GIG = { bands: ["Muse"], date: "2024-05-02", venue: "Zénith", city: "Lille", country: "France", rating: 4.5, review: null };
const RECAP: Recap = {
  year: 2024, complete: true, totals: { gigs: 5, bands: 7, venues: 3, cities: 2, countries: 1, spent: 120, averageRating: 4.5 }, previousYearGigs: 3, newBands: 6,
  months: [0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0], topBands: [{ band: "Muse", count: 3 }], topVenue: { venue: "Zénith", city: "Lille", count: 4 }, firstGig: GIG, lastGig: GIG, bestGig: GIG,
};

beforeEach(() => {
  dashboard.current = { gigs: [{ date: "2999-01-01" }, { date: "2024-05-02" }, { date: "2023-05-02" }], version: 1, account: null, preferences: { language: "fr", currency: "EUR", theme: "light" }, subscription: null, t };
});

it("opens the latest year with a gig, and compares it with the one before", async () => {
  stubBackend({ "GET /recap?year=2024": { body: RECAP } });
  render(<RecapView />);
  expect(await screen.findByRole("heading", { name: `${t.recapTitle} 2024` })).toBeTruthy();
  expect(screen.getByText(`2 ${t.moreThan} 2023`)).toBeTruthy();
  expect(screen.queryByText(t.recapOngoing)).toBeNull();
});

it("changes the year", async () => {
  stubBackend({ "GET /recap?year=2024": { body: RECAP }, "GET /recap?year=2023": { body: { ...RECAP, year: 2023, previousYearGigs: 0 } } });
  render(<RecapView />);
  await userEvent.selectOptions(await screen.findByLabelText(t.recapYear), "2023");
  expect(await screen.findByRole("heading", { name: `${t.recapTitle} 2023` })).toBeTruthy();
});

it("shares the year, and prints it", async () => {
  stubBackend({ "GET /recap?year=2024": { body: RECAP } });
  render(<RecapView />);
  expect(await screen.findByRole("button", { name: t.share })).toBeTruthy();
  expect(screen.getByRole("button", { name: t.poster })).toBeTruthy();
});

it("invites the others to subscribe", async () => {
  stubBackend({ "GET /recap?year=2024": { status: 403, body: { code: "SUBSCRIPTION_REQUIRED" } } });
  render(<RecapView />);
  expect((await screen.findByRole("link", { name: t.seeSubscription })).getAttribute("href")).toBe("/dashboard/subscription");
});
