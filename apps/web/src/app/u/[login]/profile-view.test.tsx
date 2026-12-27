import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../../test/backend";
import { messages } from "../../../lib/messages";
import ProfileView from "./profile-view";

const dashboard = { version: 1, account: null, preferences: { language: "fr", currency: "EUR" }, t: messages.fr };
vi.mock("next/navigation", () => ({ useParams: () => ({ login: "bob" }) }));
vi.mock("../../dashboard/dashboard-shell", () => ({ useDashboard: () => dashboard }));

const PROFILE = { login: "bob", totalGigs: 0, totalBands: 0, gigsThisYear: 0, averageRating: null, topBands: [], topVenues: [], gigsPerYear: [], upcoming: [], gigs: { content: [], page: 0, size: 20, hasNext: false } };

it("shows the profile in the language of the account", async () => {
  stubBackend({ "GET /profiles?login=bob": { body: PROFILE } });
  render(<ProfileView />);
  expect(await screen.findByText(messages.fr.noPublicGigs)).toBeTruthy();
  expect(screen.getByText(messages.fr.averageRating)).toBeTruthy();
});

it("says the same for an unknown and a private profile", async () => {
  stubBackend({ "GET /profiles?login=bob": { status: 404, body: { message: "Profile not found." } } });
  render(<ProfileView />);
  expect((await screen.findByRole("alert")).textContent).toContain(messages.fr.profileMissing);
});
