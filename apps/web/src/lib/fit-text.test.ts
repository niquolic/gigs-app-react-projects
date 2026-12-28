import { describe, expect, it } from "vitest";
import { fitText } from "./fit-text";

const lineOf = (size: string) => Number(/\/ ([\d.]+)\)/.exec(size)![1]);
const poster = { letters: "poster", min: 2, max: 10 } as const;

describe("fitText", () => {
  it("keeps a short name on one line", () => {
    expect(lineOf(fitText("Aya Nakamura", { ...poster, wrap: "long" }))).toBeGreaterThan(lineOf(fitText("Aya Nakamura", { ...poster, wrap: "words" })));
  });
  it("cuts a long name between two words", () => {
    const name = "King Gizzard & The Lizard Wizard";
    expect(lineOf(fitText(name, { ...poster, wrap: "long" }))).toBeLessThan(lineOf(fitText(name, { ...poster, wrap: "never" })));
  });
  it("leaves room for the longest word", () => {
    expect(lineOf(fitText("Khatia Buniatishvili", { ...poster, wrap: "words" }))).toBe(lineOf(fitText("Buniatishvili", { ...poster, wrap: "never" })));
  });
  it("accepts an empty name", () => {
    expect(fitText("", { ...poster, wrap: "long" })).toBe("clamp(2rem, calc(100cqw / 1.00), 10rem)");
  });
});
