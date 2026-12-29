import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import type { Account } from "../../lib/api";
import { messages } from "../../lib/messages";
import AccountEmail from "./account-email";
import AccountLogin from "./account-login";
import AccountProfile from "./account-profile";
import DeleteAccount from "./delete-account";

const t = messages.fr;
const NO_EMAIL: Account = { login: "alice", loginShareable: true, email: null, pendingEmail: null, profile: { isPublic: false, showReviews: false, showUpcoming: false, showSupport: true } };
const PENDING: Account = { ...NO_EMAIL, pendingEmail: "alice@example.test" };

async function addEmail(onChange: (account: Account) => void) {
  render(<AccountEmail account={NO_EMAIL} onChange={onChange} labels={t} />);
  await userEvent.click(screen.getByRole("button", { name: t.addEmail }));
  await userEvent.type(screen.getByLabelText(t.newEmail), "alice@example.test");
  await userEvent.type(screen.getByLabelText(t.currentPassword), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: t.sendConfirmation }));
}

it("adds an address with the password", async () => {
  const onChange = vi.fn();
  const calls = stubBackend({ "PUT /user/email": { body: PENDING } });
  await addEmail(onChange);
  expect(calls[0].body).toEqual({ email: "alice@example.test", password: "correct-horse" });
  expect(onChange).toHaveBeenCalledWith(PENDING);
});

it("shows the saved address even if its email could not be sent", async () => {
  const onChange = vi.fn();
  stubBackend({ "PUT /user/email": { status: 503, body: { code: "EMAIL_NOT_SENT" } }, "GET /user/account": { body: PENDING } });
  await addEmail(onChange);
  expect(onChange).toHaveBeenCalledWith(PENDING);
  expect(screen.getByRole("alert").textContent).toContain(t.emailNotSent);
});

it("sends the confirmation again", async () => {
  const calls = stubBackend({ "POST /user/email/resend": {} });
  render(<AccountEmail account={PENDING} onChange={() => undefined} labels={t} />);
  expect(screen.getByText(t.toConfirm)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: t.resendEmail }));
  expect(calls).toHaveLength(1);
  expect(screen.getByRole("status").textContent).toBe(t.emailResent);
});

async function deleteAccount(onDeleted: () => void) {
  render(<DeleteAccount labels={t} onDeleted={onDeleted} />);
  await userEvent.click(screen.getByRole("button", { name: t.deleteAccount }));
  await userEvent.type(screen.getByLabelText(t.currentPassword), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: t.deleteForever }));
}

it("deletes the account with the password, then clears the session", async () => {
  const onDeleted = vi.fn();
  const calls = stubBackend({ "POST /user/delete": {}, "POST /api/auth/logout": {} });
  await deleteAccount(onDeleted);
  expect(calls.map((call) => call.route)).toEqual(["POST /user/delete", "POST /api/auth/logout"]);
  expect(calls[0].body).toEqual({ password: "correct-horse" });
  expect(onDeleted).toHaveBeenCalledOnce();
});

it("keeps the account when the password is wrong", async () => {
  const onDeleted = vi.fn();
  stubBackend({ "POST /user/delete": { status: 403, body: { code: "WRONG_PASSWORD" } } });
  await deleteAccount(onDeleted);
  expect(screen.getByRole("alert").textContent).toContain(t.wrongPassword);
  expect(onDeleted).not.toHaveBeenCalled();
});

it("makes the profile public, then shows its link", async () => {
  const onChange = vi.fn();
  const calls = stubBackend({ "PUT /user/profile": { body: PENDING } });
  render(<AccountProfile supporter={false} account={NO_EMAIL} onChange={onChange} labels={t} />);
  expect(screen.queryByText(/\/u\/alice/)).toBeNull();
  await userEvent.click(screen.getByLabelText(t.publicProfileOn));
  expect(calls[0].body).toEqual({ isPublic: true, showReviews: false, showUpcoming: false, showSupport: true });
  expect(onChange).toHaveBeenCalledWith(PENDING);
});

it("keeps the other choices when one changes", async () => {
  const calls = stubBackend({ "PUT /user/profile": { body: NO_EMAIL } });
  render(<AccountProfile supporter={false} account={{ ...NO_EMAIL, profile: { isPublic: true, showReviews: true, showUpcoming: false, showSupport: true } }} onChange={() => undefined} labels={t} />);
  expect(screen.getByRole("link", { name: t.openProfile }).getAttribute("href")).toBe("/u/alice");
  await userEvent.click(screen.getByLabelText(t.showUpcoming));
  expect(calls[0].body).toEqual({ isPublic: true, showReviews: true, showUpcoming: true, showSupport: true });
});

it("lets a subscriber hide the support badge, and does not offer it to the others", async () => {
  const calls = stubBackend({ "PUT /user/profile": { body: NO_EMAIL } });
  const account = { ...NO_EMAIL, profile: { ...NO_EMAIL.profile, isPublic: true } };
  const { rerender } = render(<AccountProfile supporter={false} account={account} onChange={() => undefined} labels={t} />);
  expect(screen.queryByLabelText(t.showSupport)).toBeNull();
  rerender(<AccountProfile supporter account={account} onChange={() => undefined} labels={t} />);
  await userEvent.click(screen.getByLabelText(t.showSupport));
  expect(calls[0].body).toEqual({ isPublic: true, showReviews: false, showUpcoming: false, showSupport: false });
});

it("asks for another login when the current one does not fit in a link", () => {
  render(<AccountProfile supporter={false} account={{ ...NO_EMAIL, login: "alice@example.test", loginShareable: false }} onChange={() => undefined} labels={t} />);
  expect((screen.getByLabelText(t.publicProfileOn) as HTMLInputElement).disabled).toBe(true);
  expect(screen.getByText(t.loginNotShareable)).toBeTruthy();
});

it("changes the login with the password, and says when it is taken", async () => {
  const onChange = vi.fn();
  const calls = stubBackend({ "PUT /user/login": { status: 409, body: { code: "LOGIN_TAKEN" } } });
  render(<AccountLogin account={NO_EMAIL} onChange={onChange} labels={t} />);
  await userEvent.click(screen.getByRole("button", { name: t.changeLogin }));
  await userEvent.type(screen.getByLabelText(t.newLogin), "bob");
  await userEvent.type(screen.getByLabelText(t.currentPassword), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: t.saveLogin }));
  expect(calls[0].body).toEqual({ login: "bob", password: "correct-horse" });
  expect(screen.getByRole("alert").textContent).toContain(t.loginTaken);
  expect(onChange).not.toHaveBeenCalled();
});
