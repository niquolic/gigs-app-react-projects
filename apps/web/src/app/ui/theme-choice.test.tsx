import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import ThemeChoice from "./theme-choice";

const t = messages.fr;

it("shows the current theme and gives the other one", async () => {
  const onChange = vi.fn();
  render(<ThemeChoice value="light" onChange={onChange} labels={t} />);
  expect((screen.getByLabelText(t.themeLight) as HTMLInputElement).checked).toBe(true);
  await userEvent.click(screen.getByLabelText(t.themeDark));
  expect(onChange).toHaveBeenCalledWith("dark");
});
