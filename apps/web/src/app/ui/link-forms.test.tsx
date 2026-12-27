import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import { messages } from "../../lib/messages";
import ConfirmEmailButton from "./confirm-email-button";
import ForgotPasswordForm from "./forgot-password-form";
import ResetPasswordForm from "./reset-password-form";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
const t = messages.fr;

beforeEach(() => { router.replace.mockReset(); window.location.hash = "#secret-token"; });
afterEach(() => { window.location.hash = ""; });

async function fillPasswords(first: string, second: string) {
  render(<ResetPasswordForm language="fr" />);
  await userEvent.type(screen.getByLabelText(t.newPassword), first);
  await userEvent.type(screen.getByLabelText(t.confirmPassword), second);
  await userEvent.click(screen.getByRole("button", { name: t.resetSubmit }));
}

it("asks for a link without saying whether the account exists", async () => {
  const calls = stubBackend({ "POST /password/forgot": {} });
  render(<ForgotPasswordForm language="fr" />);
  await userEvent.type(screen.getByLabelText(t.email), "alice@example.test");
  await userEvent.click(screen.getByRole("button", { name: t.forgotSubmit }));
  expect(calls[0].body).toEqual({ email: "alice@example.test" });
  expect(screen.getByRole("status").textContent).toBe(t.forgotSent);
});

it("changes the password with the token of the link", async () => {
  const calls = stubBackend({ "POST /password/reset": {} });
  await fillPasswords("new-password", "new-password");
  expect(calls[0].body).toEqual({ token: "secret-token", password: "new-password" });
  expect(router.replace).toHaveBeenCalledWith("/login?notice=reset");
});

it("sends nothing when the new passwords differ", async () => {
  const calls = stubBackend({});
  await fillPasswords("new-password", "other-password");
  expect(screen.getByRole("alert").textContent).toContain(t.passwordMismatch);
  expect(calls).toHaveLength(0);
});

it("explains that a link has expired", async () => {
  stubBackend({ "POST /password/reset": { status: 410, body: { code: "INVALID_LINK" } } });
  await fillPasswords("new-password", "new-password");
  expect(screen.getByRole("alert").textContent).toContain(t.invalidLink);
});

it("confirms the address only after a click", async () => {
  const calls = stubBackend({ "POST /email/confirm": {} });
  render(<ConfirmEmailButton language="fr" />);
  expect(calls).toHaveLength(0);
  await userEvent.click(screen.getByRole("button", { name: t.confirmEmailSubmit }));
  expect(calls[0].body).toEqual({ token: "secret-token" });
  expect(screen.getByRole("status").textContent).toContain(t.emailConfirmed);
});
