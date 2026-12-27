import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import type { Account } from "../../lib/api";
import { messages } from "../../lib/messages";
import AccountEmail from "./account-email";
import DeleteAccount from "./delete-account";

const t = messages.fr;
const NO_EMAIL: Account = { login: "alice", email: null, pendingEmail: null };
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
