import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import ThemeChoice from "./theme-choice";

const t = messages.fr;
const radio = (label: string) => screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement;

it("shows the current theme and gives another one", async () => {
  const onChange = vi.fn();
  render(<ThemeChoice premium value="light" onChange={onChange} labels={t} />);
  expect(radio(t.themeLight).checked).toBe(true);
  await userEvent.click(radio(t.themeRetro));
  expect(onChange).toHaveBeenCalledWith("retro");
  expect(screen.queryByText(t.premiumTag)).toBeNull();
});

it("keeps two themes open without the subscription, and shows the others closed", async () => {
  const onChange = vi.fn();
  render(<ThemeChoice premium={false} value="light" onChange={onChange} labels={t} />);
  expect([t.themeCitrus, t.themeRetro, t.themeCoral].map((label) => radio(label).disabled)).toEqual([true, true, true]);
  await userEvent.click(radio(t.themeCitrus));
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.click(radio(t.themeDark));
  expect(onChange).toHaveBeenCalledWith("dark");
  expect(screen.getByRole("link", { name: t.seeSubscription }).getAttribute("href")).toBe("/dashboard/subscription");
});
