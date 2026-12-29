import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { messages } from "../../lib/messages";
import RatingStars, { STARS, starFill } from "./rating-stars";

it("fills the stars from the left, down to the half point", () => {
  expect(STARS.map((star) => starFill(3.5, star))).toEqual([1, 1, 1, 0.5, 0]);
});

it("says the rating to screen readers", () => {
  render(<RatingStars rating={4.5} language="fr" labels={messages.fr} />);
  expect(screen.getByRole("img", { name: "4,5 sur 5" })).toBeTruthy();
});
