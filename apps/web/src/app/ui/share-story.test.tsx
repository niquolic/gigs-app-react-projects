import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import { messages } from "../../lib/messages";
import ShareStory from "./share-story";

const t = messages.fr;
const storyImage = vi.hoisted(() => vi.fn());
const dashboard = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("../../lib/story-image", async (load) => ({ ...await load<object>(), storyImage }));
vi.mock("../(member)/dashboard-shell", () => ({ useDashboard: () => dashboard.current }));

const account = (isPublic: boolean) => ({ login: "alice", loginShareable: true, email: null, pendingEmail: null, profile: { isPublic, showReviews: false, showUpcoming: false, showSupport: true } });
const subscription = (premium: boolean) => ({ available: true, premium, offers: [], currencies: [], current: null });
const radio = (label: string) => screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement;
const venue = { venue: "Zénith", city: "Lille", count: 3 };
const FREE = {
  "GET /getGigStats": { body: { totalNumberOfGigs: 12 } },
  "GET /getStatsOfUser?page=0": { body: { content: [{ band: "Muse", count: 4 }] } },
  "GET /getVenueStatsOfUser?page=0": { body: { content: [venue] } },
};

beforeEach(() => {
  dashboard.current = { gigs: [{ date: "2024-05-02" }], account: account(false), preferences: { language: "fr", currency: "EUR", theme: "light" }, subscription: subscription(false), t };
  storyImage.mockResolvedValue(new Blob(["image"], { type: "image/png" }));
  stubBackend(FREE);
});

/** A phone has a coarse pointer, and shares files. */
function device(phone: boolean, share = vi.fn(async () => undefined)) {
  vi.stubGlobal("matchMedia", () => ({ matches: phone }));
  vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { canShare: () => true, share }));
  return share;
}
const openStory = async () => {
  render(<ShareStory />);
  await userEvent.click(screen.getByRole("button", { name: t.share }));
  return screen.findByAltText(t.storyAlt);
};

it("shows the global figures, without a link when the profile is private", async () => {
  device(false);
  await openStory();
  expect(storyImage).toHaveBeenCalledWith(
    { totalGigs: 12, topBands: [{ band: "Muse", count: 4 }], topVenue: venue },
    { model: "ticket", theme: "light", title: t.storyTitle, profileAddress: undefined, language: "fr", labels: t },
  );
});

it("keeps one model and two themes open without the subscription", async () => {
  device(false);
  await openStory();
  expect([t.storyTicket, t.themeLight, t.themeDark].map((label) => radio(label).disabled)).toEqual([false, false, false]);
  expect([t.storyStack, t.storyLineup, t.storyFigures, t.themeCitrus].map((label) => radio(label).disabled)).toEqual([true, true, true, true]);
  await userEvent.click(radio(t.themeDark));
  await waitFor(() => expect(storyImage).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ theme: "dark" })));
});

it("asks the server for the figures of a model of the subscription, once", async () => {
  device(false);
  dashboard.current.subscription = subscription(true);
  const story = { totalGigs: 12, bands: 30 };
  const calls = stubBackend({ ...FREE, "GET /story": { body: story } });
  await openStory();
  await userEvent.click(radio(t.storyFigures));
  await waitFor(() => expect(storyImage).toHaveBeenLastCalledWith(story, expect.objectContaining({ model: "figures" })));
  await userEvent.click(radio(t.themeRetro));
  await waitFor(() => expect(storyImage).toHaveBeenLastCalledWith(story, expect.objectContaining({ model: "figures", theme: "retro" })));
  expect(calls.filter(({ route }) => route === "GET /story")).toHaveLength(1);
});

it("says so when the server refuses a model: the subscription ended meanwhile", async () => {
  device(false);
  dashboard.current.subscription = subscription(true);
  stubBackend({ ...FREE, "GET /story": { status: 403, body: { code: "SUBSCRIPTION_REQUIRED" } } });
  await openStory();
  await userEvent.click(radio(t.storyStack));
  expect((await screen.findByRole("alert")).textContent).toContain(t.premiumOnly);
});

it("shares the figures of one year", async () => {
  device(false);
  dashboard.current.subscription = subscription(true);
  stubBackend({ "GET /story?year=2024": { body: { totalGigs: 5 } } });
  render(<ShareStory year={2024} />);
  await userEvent.click(screen.getByRole("button", { name: t.share }));
  await screen.findByAltText(t.storyAlt);
  expect(storyImage).toHaveBeenCalledWith({ totalGigs: 5 }, expect.objectContaining({ title: `${t.recapStory} 2024` }));
});

it("adds the address of a profile that members can open", async () => {
  device(false);
  dashboard.current.account = account(true);
  await openStory();
  expect(storyImage.mock.calls[0][1].profileAddress).toBe(`${window.location.host}/u/alice`);
});

it("opens the share menu of a phone, and says nothing when it is closed", async () => {
  const share = device(true, vi.fn(async () => { throw new DOMException("", "AbortError"); }));
  await openStory();
  await userEvent.click(screen.getAllByRole("button", { name: t.share }).at(-1)!);
  expect(share).toHaveBeenCalledWith({ files: [expect.any(File)] });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("button", { name: t.download })).toBeTruthy();
});

it("only downloads on a computer", async () => {
  device(false);
  await openStory();
  expect(screen.getAllByRole("button", { name: t.share })).toHaveLength(1);
});

it("stays hidden until a gig has been seen", () => {
  dashboard.current.gigs = [{ date: "2999-01-01" }];
  render(<ShareStory />);
  expect(screen.queryByRole("button")).toBeNull();
});
