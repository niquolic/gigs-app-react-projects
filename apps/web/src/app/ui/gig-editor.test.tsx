import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Gig } from "../../lib/api";
import { messages } from "../../lib/messages";
import GigEditor from "./gig-editor";

const GIG = { id: "1", bands: ["Muse"], venue: "Olympia", city: "Paris", country: "France", date: "2024-05-02T00:00:00Z", price: 45.5, rating: 4.5, review: "Quel son !" } as unknown as Gig;

it("keeps the rating and the review when another field changes", async () => {
  const onSave = vi.fn(async () => undefined);
  render(<GigEditor gig={GIG} gigs={[GIG]} language="fr" currency="EUR" onSave={onSave} onClose={() => undefined} labels={messages.fr} />);
  const city = screen.getByDisplayValue("Paris");
  await userEvent.clear(city);
  await userEvent.type(city, "Lyon");
  await userEvent.click(document.querySelector<HTMLButtonElement>('button[type="submit"]')!);
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ city: "Lyon", price: 45.5, rating: 4.5, review: "Quel son !" }));
});

it("accepts a name that holds a comma, between quotes", async () => {
  const onSave = vi.fn(async () => undefined);
  render(<GigEditor gig={GIG} gigs={[GIG]} language="fr" currency="EUR" onSave={onSave} onClose={() => undefined} labels={messages.fr} />);
  const bands = document.querySelector<HTMLInputElement>("#gig-bands")!;
  await userEvent.type(bands, '"Froid, Moi"{Enter}Gojira, Korn');
  await userEvent.click(document.querySelector<HTMLButtonElement>('button[type="submit"]')!);
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ bands: ["Muse", "Froid, Moi", "Gojira", "Korn"] }));
});
