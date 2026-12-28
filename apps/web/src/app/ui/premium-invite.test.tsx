import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Subscription } from "../../lib/api";
import { messages } from "../../lib/messages";
import PremiumInvite from "./premium-invite";

const t = messages.fr;
const dashboard = { preferences: { language: "fr", currency: "EUR" }, subscription: null as Subscription | null, t };
vi.mock("../(member)/dashboard-shell", () => ({ useDashboard: () => dashboard }));

const NONE: Subscription = { available: true, premium: false, offers: [{ plan: "MONTHLY", amount: 199 }, { plan: "YEARLY", amount: 1199 }], currencies: ["EUR"], current: null };

it("invites those who have no subscription", () => {
  dashboard.subscription = NONE;
  render(<PremiumInvite />);
  expect((screen.getByRole("link", { name: t.seeSubscription })).getAttribute("href")).toBe("/dashboard/subscription");
  expect(screen.getByText(/1,99.€/)).toBeTruthy();
});

it.each([
  ["subscribers", { ...NONE, premium: true, current: { plan: "MONTHLY", amount: 199, currency: "EUR", status: "active", renewsAt: "2027-01-28T10:00:00Z", endsAt: null, withdrawable: false } }],
  ["everybody while nothing can be bought", { ...NONE, available: false }],
  ["everybody when it could not be loaded", null],
])("stays away from %s", (_, subscription) => {
  dashboard.subscription = subscription as Subscription | null;
  const { container } = render(<PremiumInvite />);
  expect(container.innerHTML).toBe("");
});
