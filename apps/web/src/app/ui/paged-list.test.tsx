import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { messages } from "../../lib/messages";
import PagedList from "./paged-list";

it("shows the first page, then the next one on demand, even after a failure", async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue({ content: ["Gojira"], page: 1, size: 1, hasNext: false });
  render(<PagedList first={{ content: ["Muse"], page: 0, size: 1, hasNext: true }} load={load} labels={messages.fr}>{(items) => <p>{items.join(" + ")}</p>}</PagedList>);
  await userEvent.click(screen.getByRole("button", { name: new RegExp(messages.fr.more) }));
  expect(await screen.findByRole("alert")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: messages.fr.retry }));
  expect(await screen.findByText("Muse + Gojira")).toBeTruthy();
  expect(load).toHaveBeenLastCalledWith(1);
  expect(screen.queryByRole("button")).toBeNull();
});
