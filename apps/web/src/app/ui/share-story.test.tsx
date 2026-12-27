import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import { messages } from "../../lib/messages";
import ShareStory from "./share-story";

const t = messages.fr;
const storyImage = vi.hoisted(() => vi.fn());
const dashboard = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("../../lib/story-image", () => ({ STORY_NAME: "story.png", storyImage }));
vi.mock("../dashboard/dashboard-shell", () => ({ useDashboard: () => dashboard.current }));

const account = (isPublic: boolean) => ({ login: "alice", loginShareable: true, email: null, pendingEmail: null, profile: { isPublic, showReviews: false, showUpcoming: false } });
const venue = { venue: "Zénith", city: "Lille", count: 3 };

beforeEach(() => {
  dashboard.current = { gigs: [{ date: "2024-05-02" }], account: account(false), t };
  storyImage.mockResolvedValue(new Blob(["image"], { type: "image/png" }));
  stubBackend({
    "GET /getGigStats": { body: { totalNumberOfGigs: 12 } },
    "GET /getStatsOfUser?page=0": { body: { content: [{ band: "Muse", count: 4 }] } },
    "GET /getVenueStatsOfUser?page=0": { body: { content: [venue] } },
  });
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
  expect(storyImage).toHaveBeenCalledWith({ totalGigs: 12, topBands: [{ band: "Muse", count: 4 }], topVenue: venue, profileAddress: undefined }, t);
});

it("adds the address of a profile that members can open", async () => {
  device(false);
  dashboard.current.account = account(true);
  await openStory();
  expect(storyImage.mock.calls[0][0].profileAddress).toBe(`${window.location.host}/u/alice`);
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
