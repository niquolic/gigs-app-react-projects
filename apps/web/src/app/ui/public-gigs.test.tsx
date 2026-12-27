import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { stubBackend } from "../../../test/backend";
import type { PublicGig } from "../../lib/api";
import { messages } from "../../lib/messages";
import PublicGigs from "./public-gigs";

const gig = (band: string): PublicGig => ({ bands: [band], date: "2024-05-02", venue: "Zénith", city: "Lille", country: "France", rating: 4.5, review: null });

it("shows the past gigs, then the next page on demand", async () => {
  const calls = stubBackend({ "GET /profiles/gigs?login=alice&page=1": { body: { content: [gig("Gojira")], page: 1, size: 1, hasNext: false } } });
  render(<PublicGigs login="alice" first={{ content: [gig("Muse")], page: 0, size: 1, hasNext: true }} language="fr" />);
  await userEvent.click(screen.getByRole("button", { name: new RegExp(messages.fr.more) }));
  expect(await screen.findByText("Gojira")).toBeTruthy();
  expect(screen.getByText("Muse")).toBeTruthy();
  expect(calls).toHaveLength(1);
  expect(screen.queryByRole("button")).toBeNull();
});
