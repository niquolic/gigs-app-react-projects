import { expect, it } from "vitest";
import { returnPath, withReturnPath } from "./return-path";

it("only goes back to profiles and to the subscription", () => {
  for (const path of ["/u/fan_22", "/dashboard/subscription", "/dashboard/subscription/cancel", "/dashboard/subscription/withdraw"]) expect(returnPath(path)).toBe(path);
  for (const value of ["https://evil.test", "//evil.test", "/u//evil.test", "/u/../dashboard", "/\\evil.test", "/u/a b", "/dashboard/subscription/../..", "/dashboard/subscription?from=checkout", ["/u/fan"], undefined]) {
    expect(returnPath(value)).toBeUndefined();
  }
});

it("adds the page to an address", () => {
  expect(withReturnPath("/login", "/u/fan")).toBe("/login?next=%2Fu%2Ffan");
  expect(withReturnPath("/login?notice=registered", "/u/fan")).toBe("/login?notice=registered&next=%2Fu%2Ffan");
  expect(withReturnPath("/login", undefined)).toBe("/login");
});
