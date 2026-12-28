import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { Subscription } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import SubscriptionView from "./subscription-view";

const t = messages.fr;
const dashboard = { preferences: { language: "fr", currency: "GBP" }, showSubscription: vi.fn(), t };
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard }));

const NONE: Subscription = { available: true, premium: false, offers: [{ plan: "MONTHLY", amount: 199 }, { plan: "YEARLY", amount: 1199 }], currencies: ["EUR", "USD", "GBP"], current: null };
const ACTIVE: Subscription = { ...NONE, premium: true, current: { plan: "MONTHLY", amount: 199, currency: "USD", status: "active", renewsAt: "2027-01-28T10:00:00Z", endsAt: null, withdrawable: false } };
const assign = vi.fn();

beforeEach(() => {
  dashboard.preferences.currency = "GBP";
  assign.mockReset();
  vi.stubGlobal("location", { ...window.location, assign });
});

it("shows the prices in the currency of the user, then opens the payment page", async () => {
  const calls = stubBackend({ "GET /subscription": { body: NONE }, "POST /subscription/checkout": { body: { url: "https://checkout.test/1" } } });
  render(<SubscriptionView />);
  expect(await screen.findByText(/^1,99.£/)).toBeTruthy();
  await userEvent.selectOptions(screen.getByLabelText(t.currency), "USD");
  expect(screen.getByText(/^1,99.\$/)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: t.subscribeYearly }));
  expect(calls.at(-1)?.body).toEqual({ plan: "YEARLY", currency: "USD" });
  expect(assign).toHaveBeenCalledWith("https://checkout.test/1");
});

it("only shows the chosen plan as opening, and opens a single payment page", async () => {
  const calls = stubBackend({ "GET /subscription": { body: NONE }, "POST /subscription/checkout": { body: { url: "https://checkout.test/1" } } });
  render(<SubscriptionView />);
  await userEvent.click(await screen.findByRole("button", { name: t.subscribeMonthly }));
  expect(screen.getAllByRole("button", { name: t.openingStripe })).toHaveLength(1);
  const other = screen.getByRole("button", { name: t.subscribeYearly }) as HTMLButtonElement;
  expect(other.disabled).toBe(false);
  await userEvent.click(other);
  expect(calls.filter(({ body }) => body)).toEqual([expect.objectContaining({ body: { plan: "MONTHLY", currency: "GBP" } })]);
});

it("starts in euros when the currency of the user cannot be used", async () => {
  dashboard.preferences.currency = "CHF";
  stubBackend({ "GET /subscription": { body: NONE } });
  render(<SubscriptionView />);
  expect((await screen.findByLabelText(t.currency) as HTMLSelectElement).value).toBe("EUR");
  expect(screen.queryByText(/CHF/)).toBeNull();
});

it("lets the user try again when the payment page cannot open", async () => {
  stubBackend({ "GET /subscription": { body: NONE }, "POST /subscription/checkout": { status: 503, body: { code: "BILLING_UNAVAILABLE" } } });
  render(<SubscriptionView />);
  const subscribe = await screen.findByRole("button", { name: t.subscribeMonthly });
  await userEvent.click(subscribe);
  expect(screen.getByRole("alert").textContent).toContain(t.billingUnavailable);
  await waitFor(() => expect((screen.getByRole("button", { name: t.subscribeMonthly }) as HTMLButtonElement).disabled).toBe(false));
  expect(assign).not.toHaveBeenCalled();
});

it("asks Stripe again after a payment, and thanks the user", async () => {
  stubBackend({ "POST /subscription/refresh": { body: ACTIVE }, "POST /subscription/portal": { body: { url: "https://portal.test/1" } } });
  render(<SubscriptionView from="checkout" />);
  expect(await screen.findByText(t.subscriptionThanks)).toBeTruthy();
  expect(screen.getByText(/28 janvier 2027/).textContent).toContain(t.renewsOn);
  expect(screen.queryByRole("button", { name: t.subscribeMonthly })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: t.manageSubscription }));
  expect(assign).toHaveBeenCalledWith("https://portal.test/1");
});

it("says until when a stopped subscription works", async () => {
  stubBackend({ "GET /subscription": { body: { ...ACTIVE, current: { ...ACTIVE.current, endsAt: "2027-01-28T10:00:00Z" } } } });
  render(<SubscriptionView />);
  expect((await screen.findByText(/28 janvier 2027/)).textContent).toContain(t.endsOn);
});

it("keeps the price that the user pays, even when the price of new subscriptions changed", async () => {
  stubBackend({ "GET /subscription": { body: { ...ACTIVE, current: { ...ACTIVE.current, plan: "YEARLY", amount: 1000, currency: "EUR" } } } });
  render(<SubscriptionView />);
  expect(await screen.findByText(/10,00.€/)).toBeTruthy();
});

it("offers to cancel at any time, and to withdraw for 14 days only", async () => {
  stubBackend({ "GET /subscription": { body: ACTIVE } });
  const { unmount } = render(<SubscriptionView />);
  expect((await screen.findByRole("link", { name: t.cancelContract })).getAttribute("href")).toBe("/dashboard/subscription/cancel");
  expect(screen.queryByRole("link", { name: t.withdrawContract })).toBeNull();
  unmount();
  stubBackend({ "GET /subscription": { body: { ...ACTIVE, current: { ...ACTIVE.current, withdrawable: true } } } });
  render(<SubscriptionView />);
  expect((await screen.findByRole("link", { name: t.withdrawContract })).getAttribute("href")).toBe("/dashboard/subscription/withdraw");
});

it("takes a cancellation back", async () => {
  stubBackend({ "GET /subscription": { body: { ...ACTIVE, current: { ...ACTIVE.current, endsAt: "2027-01-28T10:00:00Z" } } }, "POST /subscription/resume": { body: ACTIVE } });
  render(<SubscriptionView />);
  await userEvent.click(await screen.findByRole("button", { name: t.resumeSubscription }));
  expect(await screen.findByText(t.subscriptionResumed)).toBeTruthy();
  expect(screen.getByText(/28 janvier 2027/).textContent).toContain(t.renewsOn);
  expect(screen.getByRole("link", { name: t.cancelContract })).toBeTruthy();
});

it("warns about a late payment", async () => {
  stubBackend({ "GET /subscription": { body: { ...ACTIVE, current: { ...ACTIVE.current, status: "past_due" } } } });
  render(<SubscriptionView />);
  expect((await screen.findByRole("alert")).textContent).toContain(t.paymentLate);
});

it("sells nothing until Stripe is set up", async () => {
  stubBackend({ "GET /subscription": { body: { ...NONE, available: false } } });
  render(<SubscriptionView />);
  expect(await screen.findByText(t.subscriptionClosed)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
