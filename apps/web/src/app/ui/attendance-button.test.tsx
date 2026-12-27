import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import AttendanceButton from "./attendance-button";

const t = messages.fr;
const dashboard = vi.hoisted(() => ({ gigs: [] as unknown[], t: {}, openCopy: vi.fn() }));
vi.mock("../(member)/dashboard-shell", () => ({ useDashboard: () => dashboard }));
const CONCERT = { bands: ["Muse"], date: "2024-05-02", venue: "Zénith", city: "Lille", country: "France" };

beforeEach(() => { dashboard.t = t; dashboard.gigs = []; dashboard.openCopy.mockReset(); });

it("fills a new gig with the concert", async () => {
  dashboard.gigs = [{ ...CONCERT, date: "2024-05-03T00:00:00Z" }, { ...CONCERT, city: "Paris" }];
  render(<AttendanceButton concert={CONCERT} />);
  await userEvent.click(screen.getByRole("button"));
  expect(dashboard.openCopy).toHaveBeenCalledWith(CONCERT);
});

it("recognises a gig of the user, even spelled differently", () => {
  dashboard.gigs = [{ ...CONCERT, bands: ["Other"], date: "2024-05-02T00:00:00Z", venue: "ZENITH ", city: "lille" }];
  render(<AttendanceButton concert={CONCERT} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText(new RegExp(t.wasThereToo))).toBeTruthy();
});

it("speaks of the future for an upcoming concert", () => {
  render(<AttendanceButton concert={{ ...CONCERT, date: "2999-05-02" }} />);
  expect(screen.getByText(t.goThere)).toBeTruthy();
});
