import { expect, it } from "vitest";
import { returnPath, withReturnPath } from "./return-path";

it("only goes back to profiles of this site", () => {
  expect(returnPath("/u/fan_22")).toBe("/u/fan_22");
  for (const value of ["https://evil.test", "//evil.test", "/u//evil.test", "/u/../dashboard", "/\\evil.test", "/u/a b", ["/u/fan"], undefined]) {
    expect(returnPath(value)).toBeUndefined();
  }
});

it("adds the page to an address", () => {
  expect(withReturnPath("/login", "/u/fan")).toBe("/login?next=%2Fu%2Ffan");
  expect(withReturnPath("/login?notice=registered", "/u/fan")).toBe("/login?notice=registered&next=%2Fu%2Ffan");
  expect(withReturnPath("/login", undefined)).toBe("/login");
});
