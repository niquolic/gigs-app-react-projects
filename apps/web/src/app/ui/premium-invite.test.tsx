import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import PremiumInvite from "./premium-invite";

it("does not display subscription promotion during the free launch", () => {
  const { container } = render(<PremiumInvite />);
  expect(container.innerHTML).toBe("");
});
