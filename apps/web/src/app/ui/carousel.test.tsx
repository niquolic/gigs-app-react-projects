import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import Carousel from "./carousel";

const WIDTH = 300;
const scrollTo = vi.fn();

/** The test browser has no layout: the list gets a width, and scrolls at once. */
beforeEach(() => {
  scrollTo.mockReset();
  render(<Carousel label="Tour" labels={{ previous: "Previous", next: "Next" }}><p>One</p><p>Two</p><p>Three</p></Carousel>);
  const list = screen.getByRole("list");
  Object.defineProperty(list, "clientWidth", { value: WIDTH });
  list.scrollTo = scrollTo.mockImplementation(({ left }: ScrollToOptions) => { list.scrollLeft = left ?? 0; fireEvent.scroll(list); });
});

const click = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const position = () => screen.getByRole("status").textContent;

it("goes from one slide to the next, then back to the first", async () => {
  expect(position()).toBe("1 / 3");
  await click("Next");
  expect(position()).toBe("2 / 3");
  await click("Next");
  await click("Next");
  expect(position()).toBe("1 / 3");
  await click("Previous");
  expect(scrollTo).toHaveBeenLastCalledWith({ left: 2 * WIDTH });
});

it("follows a finger and the arrow keys", async () => {
  const list = screen.getByRole("list");
  list.scrollLeft = WIDTH * 0.9;
  fireEvent.scroll(list);
  expect(position()).toBe("2 / 3");
  list.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(position()).toBe("3 / 3");
});
