import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { stubBackend } from "../../../test/backend";
import SharedCombobox, { nameOption, type SharedOption } from "./shared-combobox";

function Example({ own = [], kind = "artists", onPick }: { own?: SharedOption[]; kind?: "artists" | "venues"; onPick: (option: SharedOption) => void }) {
  const [value, setValue] = useState("");
  return <SharedCombobox aria-label="Field" kind={kind} own={own} value={value} onValueChange={setValue} onPick={onPick} />;
}
const options = () => screen.queryAllByRole("option").map((option) => option.textContent);

it("suggests names entered by other users, after those of the user and without duplicates", async () => {
  const calls = stubBackend({ "GET /suggestions/artists?q=arch": { body: ["Architects", "ARCHIVE", "Arch Enemy"] } });
  const onPick = vi.fn();
  render(<Example own={[nameOption("Archive")]} onPick={onPick} />);
  await userEvent.type(screen.getByRole("combobox"), "arch");
  await waitFor(() => expect(options()).toEqual(["Archive", "Architects", "Arch Enemy"]));
  expect(calls).toHaveLength(1);
  await userEvent.click(screen.getByText("Architects"));
  expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ value: "Architects" }));
});

it("gives the city and the country of a shared venue", async () => {
  stubBackend({ "GET /suggestions/venues?q=olym": { body: [{ name: "Olympia", city: "Paris", country: "France" }] } });
  const onPick = vi.fn();
  render(<Example kind="venues" onPick={onPick} />);
  await userEvent.type(screen.getByRole("combobox"), "olym");
  await userEvent.click(await screen.findByText("Olympia"));
  expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ value: "Olympia", city: "Paris", country: "France" }));
});

it("keeps the names of the user when the server fails", async () => {
  const calls = stubBackend({ "GET /suggestions/artists?q=arch": { status: 503, body: {} } });
  render(<Example own={[nameOption("Archive")]} onPick={() => undefined} />);
  await userEvent.type(screen.getByRole("combobox"), "arch");
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(options()).toEqual(["Archive"]);
});
