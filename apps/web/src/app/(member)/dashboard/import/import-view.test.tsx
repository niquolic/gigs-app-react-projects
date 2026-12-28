import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { Gig } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import ImportView from "./import-view";

const t = messages.fr;
const reload = vi.fn(async () => undefined);
const GIGS = [{ id: "1", bands: ["Muse"], venue: "Olympia", city: "Paris", country: "France", date: "2024-05-02T00:00:00Z", price: null, rating: null, review: null }] as unknown as Gig[];

vi.mock("../../dashboard-shell", () => ({ useDashboard: () => ({ gigs: GIGS, preferences: { language: "fr", currency: "EUR" }, t: messages.fr, reload }) }));
beforeEach(() => { reload.mockClear(); });

const CSV = `Artistes;Date;Lieu;Ville
Muse;02/05/2024;Olympia;Paris
Gojira;03/05/2024;Olympia;Paris
Phoenix;04/05/2024;Aéronef;Lille
Slipknot;05/05/2024;;Lille`;

const NOTHING_KNOWN = { "POST /suggestions/places": { body: { venues: [], countries: {} } } };

async function choose(content = CSV, name = "gigs.csv") {
  render(<ImportView />);
  fireEvent.change(screen.getByLabelText(t.chooseFile), { target: { files: [new File([content], name)] } });
  await waitFor(() => expect(screen.queryByText(t.fileFormats) === null || screen.queryByRole("alert") !== null).toBe(true));
}
const row = (name: string) => screen.getByText(name).closest("li")!;
const importButton = () => screen.getByRole("button", { name: new RegExp(t.importAction) }) as HTMLButtonElement;

it("shows every gig before saving, with the duplicates unticked", async () => {
  const calls = stubBackend(NOTHING_KNOWN);
  await choose();
  expect(importButton().textContent).toContain("(1)");
  expect((within(row("Muse")).getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
  // Paris is in the gigs of the user: its country is known.
  expect(row("Gojira").textContent).toContain("France");
  expect((within(row("Slipknot")).getByRole("checkbox") as HTMLInputElement).disabled).toBe(true);
  // Only the unknown city is asked, and nothing is saved.
  await waitFor(() => expect(calls).toEqual([{ route: "POST /suggestions/places", body: { venues: [], cities: ["Lille"] } }]));
});

it("completes all the gigs of a city with one answer, then imports", async () => {
  const calls = stubBackend({ ...NOTHING_KNOWN, "POST /gigs/import": { body: { id: "import-1", count: 2 } }, "DELETE /gigs/import?id=import-1": {} });
  await choose();
  fireEvent.change(screen.getByLabelText(`${t.country}, Lille`), { target: { value: "France" } });
  fireEvent.click(screen.getByRole("button", { name: t.applyPlaces }));
  expect(row("Phoenix").textContent).toContain("France");
  fireEvent.click(importButton());
  await screen.findByRole("heading", { name: `${t.imported} (2)` });
  expect(screen.getByText(`${t.notImported} (2)`)).toBeTruthy();
  const saved = calls.find(({ route }) => route === "POST /gigs/import")!.body as { gigs: { bands: string[] }[] };
  expect(saved.gigs.map(({ bands }) => bands[0])).toEqual(["Gojira", "Phoenix"]);

  vi.stubGlobal("confirm", () => true);
  fireEvent.click(screen.getByRole("button", { name: t.cancelImport }));
  await screen.findByText(t.importCancelled);
  expect(calls.at(-1)!.route).toBe("DELETE /gigs/import?id=import-1");
});

it("uses the places known by other users", async () => {
  stubBackend({ "POST /suggestions/places": { body: { venues: [], countries: { Lille: "France" } } } });
  await choose();
  await waitFor(() => expect(importButton().textContent).toContain("(2)"));
});

it("tries again with the same import, so that nothing is saved twice", async () => {
  const calls = stubBackend({ ...NOTHING_KNOWN, "POST /gigs/import": { status: 500, body: {} } });
  await choose();
  for (let attempt = 1; attempt <= 2; attempt++) {
    fireEvent.click(importButton());
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(attempt));
    expect(screen.getByText(t.importFailed)).toBeTruthy();
  }
  const ids = calls.filter(({ route }) => route === "POST /gigs/import").map(({ body }) => (body as { id: string }).id);
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
});

it("follows the columns chosen by the user", async () => {
  stubBackend(NOTHING_KNOWN);
  await choose("Artistes;Date;Truc\nGojira;03/05/2024;Olympia");
  expect(importButton().disabled).toBe(true);
  fireEvent.change(screen.getByLabelText(new RegExp(`^${t.venue}`)), { target: { value: "2" } });
  expect(row("Gojira").textContent).toContain("Paris");
  expect(importButton().disabled).toBe(false);
});

it("shows the expected format before any file is chosen", () => {
  render(<ImportView />);
  expect(screen.getAllByText(t.formatRequired)).toHaveLength(5);
  expect(screen.getAllByText(t.formatOptional)).toHaveLength(3);
  for (const label of [t.artists, t.date, t.venue, t.city, t.country, t.price, t.rating, t.review]) expect(screen.getByText(label)).toBeTruthy();
});

it("explains why a file is refused", async () => {
  await choose("x", "old.xls");
  expect(screen.getByRole("alert").textContent).toBe(t.fileUnsupported);
});
