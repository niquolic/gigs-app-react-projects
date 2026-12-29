import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import { messages } from "../../lib/messages";
import PrintPoster from "./print-poster";

const t = messages.fr;
const poster = vi.hoisted(() => ({ posterPreview: vi.fn(), posterPdf: vi.fn() }));
const downloadBlob = vi.hoisted(() => vi.fn());
vi.mock("../../lib/year-poster", async (load) => ({ ...await load<object>(), ...poster }));
vi.mock("../../lib/download", () => ({ downloadBlob }));
vi.mock("../(member)/dashboard-shell", () => ({ useDashboard: () => ({ preferences: { language: "fr", currency: "EUR", theme: "light" }, subscription: { premium: true }, t }) }));

const GIGS = [{ bands: ["Muse"], date: "2024-05-02", venue: "Zénith", city: "Lille", country: "France", rating: null, review: null }];

beforeEach(() => {
  downloadBlob.mockReset();
  poster.posterPreview.mockReset().mockResolvedValue(new Blob(["image"]));
  poster.posterPdf.mockReset().mockResolvedValue(new Blob(["pdf"]));
});
const open = async () => {
  render(<PrintPoster year={2024} />);
  await userEvent.click(screen.getByRole("button", { name: t.poster }));
};

it("shows the poster in the chosen colours, then downloads its PDF", async () => {
  const calls = stubBackend({ "GET /recap/gigs?year=2024": { body: GIGS } });
  await open();
  await screen.findByAltText(`${t.posterAlt} 2024`);
  await userEvent.click(screen.getByLabelText(t.themeCoral));
  const drawn = { year: 2024, gigs: GIGS, theme: "coral", language: "fr", labels: t };
  await waitFor(() => expect(poster.posterPreview).toHaveBeenLastCalledWith(drawn));
  await waitFor(() => expect((screen.getByRole("button", { name: t.posterDownload }) as HTMLButtonElement).disabled).toBe(false));
  await userEvent.click(screen.getByRole("button", { name: t.posterDownload }));
  await waitFor(() => expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), "showmory-2024.pdf"));
  expect(poster.posterPdf).toHaveBeenCalledWith(drawn);
  expect(calls).toHaveLength(1);
});

it("says so when the gigs cannot be loaded, and tries again", async () => {
  stubBackend({ "GET /recap/gigs?year=2024": { status: 503, body: {} } });
  await open();
  expect(await screen.findByRole("alert")).toBeTruthy();
  stubBackend({ "GET /recap/gigs?year=2024": { body: GIGS } });
  await userEvent.click(screen.getByRole("button", { name: t.retry }));
  expect(await screen.findByAltText(`${t.posterAlt} 2024`)).toBeTruthy();
});
