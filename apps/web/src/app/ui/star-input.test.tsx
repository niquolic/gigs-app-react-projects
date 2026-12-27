import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import StarInput from "./star-input";

it("offers every half star and gives the chosen one", async () => {
  const onChange = vi.fn();
  render(<StarInput value={null} onChange={onChange} language="fr" labels={messages.fr} />);
  expect(screen.getAllByRole("radio")).toHaveLength(10);
  await userEvent.click(screen.getByRole("radio", { name: /^3,5 / }));
  expect(onChange).toHaveBeenCalledWith(3.5);
});

it("can remove the rating", async () => {
  const onChange = vi.fn();
  render(<StarInput value={4} onChange={onChange} language="fr" labels={messages.fr} />);
  await userEvent.click(screen.getByRole("button", { name: messages.fr.clearRating }));
  expect(onChange).toHaveBeenCalledWith(null);
});
