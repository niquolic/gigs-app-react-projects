import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import FirstGigs from "./first-gigs";

const openCreate = vi.hoisted(() => vi.fn());
vi.mock("../dashboard/dashboard-shell", () => ({ useDashboard: () => ({ t: messages.fr, openCreate }) }));

it("offers to add a first gig or to import a list", async () => {
  render(<FirstGigs />);
  await userEvent.click(screen.getByRole("button", { name: new RegExp(messages.fr.firstAddTitle) }));
  expect(openCreate).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: new RegExp(messages.fr.firstImportTitle) }).getAttribute("href")).toBe("/dashboard/import");
});
