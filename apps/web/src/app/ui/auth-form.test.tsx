import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import AuthForm from "./auth-form";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

beforeEach(() => { router.push.mockReset(); });

async function fillRegistration(confirmation: string, next?: string) {
  render(<AuthForm mode="register" language="fr" next={next} />);
  await userEvent.type(screen.getByLabelText("Identifiant"), "alice");
  await userEvent.type(screen.getByLabelText("Adresse email"), "alice@example.test");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "correct-horse");
  await userEvent.type(screen.getByLabelText("Confirmer le mot de passe"), confirmation);
  await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));
}

it("registers with an email address", async () => {
  const calls = stubBackend({ "POST /api/auth/register": { body: {} } });
  await fillRegistration("correct-horse");
  expect(calls[0].body).toEqual({ login: "alice", email: "alice@example.test", password: "correct-horse", language: "fr", currency: "EUR" });
  expect(router.push).toHaveBeenCalledWith("/login?notice=registered");
});

it("sends nothing when the passwords differ", async () => {
  const calls = stubBackend({});
  await fillRegistration("something-else");
  expect(screen.getByRole("alert").textContent).toContain("ne correspondent pas");
  expect(calls).toHaveLength(0);
});

it("says when the login is taken", async () => {
  stubBackend({ "POST /api/auth/register": { status: 409, body: { code: "LOGIN_TAKEN", message: "Login already used" } } });
  await fillRegistration("correct-horse");
  expect(screen.getByRole("alert").textContent).toContain("déjà pris");
  expect(router.push).not.toHaveBeenCalled();
});

it("explains that the login is blocked after too many attempts", async () => {
  stubBackend({ "POST /api/auth/login": { status: 429, body: { code: "TOO_MANY_ATTEMPTS" } } });
  render(<AuthForm mode="login" language="fr" />);
  await userEvent.type(screen.getByLabelText("Identifiant"), "alice");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "wrong-password");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(screen.getByRole("alert").textContent).toContain("Trop de tentatives");
  expect(router.push).not.toHaveBeenCalled();
});

it("opens the requested profile after the login, and keeps it through the registration", async () => {
  stubBackend({ "POST /api/auth/login": { body: {} }, "POST /api/auth/register": { body: {} } });
  const { unmount } = render(<AuthForm mode="login" language="fr" next="/u/bob" />);
  await userEvent.type(screen.getByLabelText("Identifiant"), "alice");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(router.push).toHaveBeenLastCalledWith("/u/bob");
  unmount();
  await fillRegistration("correct-horse", "/u/bob");
  expect(router.push).toHaveBeenLastCalledWith("/login?notice=registered&next=%2Fu%2Fbob");
});

it("speaks the language of the page, which becomes the one of the account", async () => {
  const calls = stubBackend({ "POST /api/auth/register": { status: 503, body: { code: "SERVER_UNAVAILABLE" } } });
  render(<AuthForm mode="register" language="en" />);
  await userEvent.type(screen.getByLabelText("Login"), "alice");
  await userEvent.type(screen.getByLabelText("Email address"), "alice@example.test");
  await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
  await userEvent.type(screen.getByLabelText("Confirm the password"), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: "Create my account" }));
  expect(calls[0].body).toMatchObject({ language: "en" });
  expect(screen.getByRole("alert").textContent).toContain("The server is unavailable");
});
