import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../../../test/backend";
import type { ConcertMap, Place } from "../../../../lib/api";
import { messages } from "../../../../lib/messages";
import ConcertMapView from "./concert-map-view";

const t = messages.fr;
const gig = (id: string, date: string, city: string | null) => ({ id, date, city, country: "France", bands: [`Groupe ${id}`], venue: "Salle" });
const past = [gig("1", "2024-05-02", "Lille"), gig("2", "2024-06-02", "Saint-Denis"), gig("3", "2999-01-01", "Lille")];
const dashboard = { gigs: past, version: 1, preferences: { language: "fr", currency: "EUR" }, t };
vi.mock("../../dashboard-shell", () => ({ useDashboard: () => dashboard }));

const place = (id: number, name: string, region: string): Place => ({ id, name, region, countryCode: "FR", latitude: 50, longitude: 3 });
const lille = place(1, "Lille", "Nord");
const saintDenis = place(2, "Saint-Denis", "Seine-Saint-Denis");
const MAP: ConcertMap = {
  home: null, countries: [{ code: "FR", gigs: 1 }], travelled: null,
  cities: [{ place: lille, name: "Lille", writtenAs: [{ city: "Lille", country: "France" }], gigs: 1, lastGig: "2024-05-02", distance: null }],
  unplaced: [{ name: { city: "Saint-Denis", country: "France" }, gigs: 1, reason: "SEVERAL_CITIES", candidates: [saintDenis, place(3, "Saint-Denis", "La Réunion")] }],
};

beforeEach(() => {
  dashboard.gigs = past;
  vi.stubGlobal("scrollTo", vi.fn());
});

it("shows the past gigs of the chosen city", async () => {
  stubBackend({ "GET /map": { body: MAP } });
  render(<ConcertMapView />);
  await userEvent.click(await screen.findByRole("button", { name: /Lille/ }));
  expect(screen.getByRole("status").textContent).toContain("France · 1 concert");
  expect(screen.getByText("Groupe 1")).toBeTruthy();
  expect(screen.queryByText("Groupe 3")).toBeNull();
});

it("shows the first gigs of a city, then all of them", async () => {
  dashboard.gigs = Array.from({ length: 12 }, (_, index) => gig(`n${index}`, "2024-05-02", "Lille"));
  stubBackend({ "GET /map": { body: MAP } });
  render(<ConcertMapView />);
  await userEvent.click(await screen.findByRole("button", { name: /Lille/ }));
  expect(screen.getAllByText(/^Groupe/)).toHaveLength(10);
  await userEvent.click(screen.getByRole("button", { name: t.more }));
  expect(screen.getAllByText(/^Groupe/)).toHaveLength(12);
});

it("asks which city it is when several have the same name", async () => {
  const calls = stubBackend({ "GET /map": { body: MAP }, "PUT /map/places": {} });
  render(<ConcertMapView />);
  expect(await screen.findByText(t.severalCities)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Saint-Denis, La Réunion, France" }));
  await waitFor(() => expect(calls.map(({ route }) => route)).toEqual(["GET /map", "PUT /map/places", "GET /map"]));
  expect(calls[1].body).toEqual({ names: [{ city: "Saint-Denis", country: "France" }], cityId: 3 });
});

it("counts the kilometres once the home city is chosen", async () => {
  const calls = stubBackend({ "GET /map": { body: MAP }, "GET /map/cities?q=lil": { body: [lille] }, "PUT /map/home": {} });
  render(<ConcertMapView />);
  expect(await screen.findAllByText(t.chooseHomeFirst)).toHaveLength(2);
  const home = screen.getByRole("heading", { name: t.homeTitle }).closest("section")!;
  await userEvent.type(within(home).getByRole("combobox"), "lil");
  await userEvent.click(await screen.findByRole("option"));
  await waitFor(() => expect(calls.at(-2)).toEqual({ route: "PUT /map/home", body: { cityId: 1 } }));
});

it("lets the member change or remove the home city", async () => {
  const calls = stubBackend({ "GET /map": { body: { ...MAP, home: lille, travelled: 60_113 } }, "DELETE /map/home": {} });
  render(<ConcertMapView />);
  expect(await screen.findByText(`1,5 ${t.earthTours}`)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: t.removeHome }));
  await waitFor(() => expect(calls.some(({ route }) => route === "DELETE /map/home")).toBe(true));
});

it("keeps the screen and says so when a choice could not be saved", async () => {
  stubBackend({ "GET /map": { body: MAP }, "PUT /map/places": { status: 503, body: {} } });
  render(<ConcertMapView />);
  await userEvent.click(await screen.findByRole("button", { name: "Saint-Denis, La Réunion, France" }));
  expect(await screen.findByRole("alert")).toBeTruthy();
});

it("invites the others to subscribe", async () => {
  stubBackend({ "GET /map": { status: 403, body: { code: "SUBSCRIPTION_REQUIRED" } } });
  render(<ConcertMapView />);
  expect(await screen.findByRole("link", { name: t.seeSubscription })).toBeTruthy();
});

it("asks nothing to the server before the first past gig", () => {
  dashboard.gigs = [past[2]];
  const calls = stubBackend({});
  render(<ConcertMapView />);
  expect(screen.getByText(t.noStats)).toBeTruthy();
  expect(calls).toHaveLength(0);
});
