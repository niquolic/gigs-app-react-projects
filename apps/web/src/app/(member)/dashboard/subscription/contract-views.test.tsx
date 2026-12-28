import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { Subscription } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import CancelView from "./cancel/cancel-view";
import WithdrawView from "./withdraw/withdraw-view";

const t = messages.fr;
const dashboard = { preferences: { language: "fr", currency: "EUR" }, account: { login: "fan", email: "fan@test.fr" }, showSubscription: vi.fn(), t };
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard }));

const current = { plan: "YEARLY", amount: 1199, currency: "EUR", status: "active", renewsAt: "2027-12-20T10:00:00Z", endsAt: null, withdrawable: true } as const;
const ACTIVE: Subscription = { available: true, premium: true, offers: [], currencies: ["EUR"], current };
const CANCELLED: Subscription = { ...ACTIVE, current: { ...current, endsAt: current.renewsAt } };
const refresh = (body: Subscription) => ({ "POST /subscription/refresh": { body } });

it("cancels after a summary, and says until when the access stays", async () => {
  const calls = stubBackend({ ...refresh(ACTIVE), "POST /subscription/cancel": { body: CANCELLED } });
  render(<CancelView />);
  expect(await screen.findByText(/11,99.€/)).toBeTruthy();
  expect(screen.getByText("fan")).toBeTruthy();
  expect(calls).toHaveLength(1);
  await userEvent.click(screen.getByRole("button", { name: t.confirmCancel }));
  const status = await screen.findByText(new RegExp(t.cancelledUntil));
  expect(status.textContent).toContain("20 décembre 2027");
  expect(status.textContent).toContain(t.cancelReceipt);
  expect(screen.queryByRole("button", { name: t.confirmCancel })).toBeNull();
});

it("does not pretend that a contract is cancelled after an error", async () => {
  stubBackend({ ...refresh(ACTIVE), "POST /subscription/cancel": { status: 503, body: { code: "BILLING_UNAVAILABLE" } } });
  render(<CancelView />);
  await userEvent.click(await screen.findByRole("button", { name: t.confirmCancel }));
  expect((await screen.findByRole("alert")).textContent).toContain(t.billingUnavailable);
  expect(screen.getByRole("button", { name: t.confirmCancel })).toBeTruthy();
});

it("has nothing to end without a subscription", async () => {
  stubBackend(refresh({ ...ACTIVE, current: null }));
  render(<CancelView />);
  expect(await screen.findByText(t.noSubscription)).toBeTruthy();
});

it("withdraws with a name and an address, then shows the receipt", async () => {
  const receipt = { declaredAt: "2026-12-28T20:15:00Z", refunded: 1199, currency: "EUR", email: "autre@test.fr", emailSent: true };
  const calls = stubBackend({ ...refresh(ACTIVE), "POST /subscription/withdraw": { body: receipt }, "GET /subscription": { body: { ...ACTIVE, premium: false, current: null } } });
  render(<WithdrawView />);
  const email = await screen.findByLabelText(t.receiptEmail);
  expect((email as HTMLInputElement).value).toBe("fan@test.fr");
  await userEvent.type(screen.getByLabelText(t.fullName), " Jeanne Fan ");
  await userEvent.clear(email);
  await userEvent.type(email, "autre@test.fr");
  await userEvent.click(screen.getByRole("button", { name: t.confirmWithdraw }));
  expect(calls.find(({ route }) => route.endsWith("/withdraw"))?.body).toEqual({ name: "Jeanne Fan", email: "autre@test.fr" });
  expect((await screen.findByRole("status")).textContent).toMatch(/28 décembre 2026.*11,99.€.*autre@test\.fr/);
  expect(screen.queryByRole("button")).toBeNull();
  // The link at the bottom of the page goes away with it.
  await waitFor(() => expect(dashboard.showSubscription).toHaveBeenLastCalledWith(expect.objectContaining({ current: null })));
});

it("says when the receipt could not be sent", async () => {
  stubBackend({ ...refresh(ACTIVE), "POST /subscription/withdraw": { body: { declaredAt: "2026-12-28T20:15:00Z", refunded: 1199, currency: "EUR", email: "fan@test.fr", emailSent: false } } });
  render(<WithdrawView />);
  await userEvent.type(await screen.findByLabelText(t.fullName), "Jeanne Fan");
  await userEvent.click(screen.getByRole("button", { name: t.confirmWithdraw }));
  expect((await screen.findByRole("alert")).textContent).toContain(t.receiptNotSent);
});

it("offers to cancel once the 14 days are over", async () => {
  stubBackend(refresh({ ...ACTIVE, current: { ...current, withdrawable: false } }));
  render(<WithdrawView />);
  expect(await screen.findByText(t.withdrawOver)).toBeTruthy();
  expect(screen.getByRole("link", { name: t.cancelContract })).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
