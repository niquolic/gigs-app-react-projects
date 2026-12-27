import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend, type Reply } from "../../../../../test/backend";
import { messages } from "../../../../lib/messages";
import FeedView from "./feed-view";

const t = messages.fr;
const dashboard = { gigs: [], account: { profile: { isPublic: false } }, preferences: { language: "fr", currency: "EUR" }, t, openAccount: vi.fn(), openCopy: vi.fn() };
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard }));

const page = (content: unknown[]) => ({ content, page: 0, size: 20, hasNext: false });
const GIG = { login: "bob", bands: ["Muse"], date: "2024-05-02", venue: "Zénith", city: "Lille", country: "France", rating: 4.5, review: null };
let replies: Record<string, Reply>;

beforeEach(() => {
  replies = {
    "GET /follows": { body: { following: [], followers: [], followerCount: 0 } },
    "GET /feed/upcoming": { body: [] },
    "GET /feed?page=0": { body: page([]) },
    "GET /members?q=bo": { body: [{ login: "bob", totalGigs: 1, followed: false }] },
    "PUT /follows?login=bob": { status: 204 },
  };
});

it("finds a member, follows them, and shows their gigs", async () => {
  const calls = stubBackend(replies);
  render(<FeedView />);
  expect(await screen.findByText(t.emptyFeed)).toBeTruthy();
  expect(screen.getByText(t.privateProfileNotice)).toBeTruthy();
  await userEvent.type(screen.getByRole("searchbox"), "bo");
  const follow = await screen.findByRole("button", { name: `${t.follow} bob` });
  replies["GET /follows"] = { body: { following: [{ login: "bob", totalGigs: 1, followed: true }], followers: [], followerCount: 0 } };
  replies["GET /feed?page=0"] = { body: page([GIG]) };
  await userEvent.click(follow);
  expect(await screen.findByRole("link", { name: "Muse" })).toBeTruthy();
  expect(calls.some((call) => call.route === "PUT /follows?login=bob")).toBe(true);
  expect(screen.getByRole("link", { name: t.whoWasThere }).getAttribute("href")).toBe("/dashboard/concert?date=2024-05-02&venue=Z%C3%A9nith&city=Lille");
});

it("counts the followers who stay private", async () => {
  replies["GET /follows"] = { body: { following: [], followers: [], followerCount: 2 } };
  stubBackend(replies);
  render(<FeedView />);
  await waitFor(() => expect(screen.getByText(`${t.followers} (2)`)).toBeTruthy());
  expect(screen.getByText(t.hiddenFollowers)).toBeTruthy();
});
