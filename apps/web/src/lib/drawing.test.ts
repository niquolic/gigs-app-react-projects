import { expect, it } from "vitest";
import { nameLines } from "./drawing";

it("writes a long name on two lines of about the same length", () => {
  const measure = (text: string) => text.length * 10;
  expect(nameLines("MUSE", 100, 10, measure)).toEqual(["MUSE"]);
  expect(nameLines("QUEENS OF THE STONE AGE", 150, 10, measure)).toEqual(["QUEENS OF", "THE STONE AGE"]);
});
