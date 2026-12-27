import { expect, it } from "vitest";
import { bandSplitter, joinBands } from "./band-names";

const split = (cell: string, column: string[] = [], known: string[] = []) => bandSplitter([cell, ...column], known)(cell);

it("separates with commas, with or without spaces, and with +", () => {
  for (const cell of ["Muse, Gojira,Korn", "Muse,Gojira,Korn", "Muse + Gojira + Korn", "Muse ,  Gojira, Korn,"]) expect(split(cell).bands).toEqual(["Muse", "Gojira", "Korn"]);
  expect(split("AC/DC, Twenty One Pilots").bands).toEqual(["AC/DC", "Twenty One Pilots"]);
});

it("keeps names that hold a comma", () => {
  expect(split("Muse, Tyler,the creator, Earth, Wind & Fire").bands).toEqual(["Muse", "Tyler,the creator", "Earth, Wind & Fire"]);
  expect(split("Froid, Moi, Muse", [], ["Froid, Moi"]).bands).toEqual(["Froid, Moi", "Muse"]);
  expect(split('"Froid, Moi", Muse').bands).toEqual(["Froid, Moi", "Muse"]);
  expect(split("Froid, Moi + Muse").bands).toEqual(["Froid, Moi", "Muse"]);
  expect(split('"Weird Al" Yankovic, Muse').bands).toEqual(['"Weird Al" Yankovic', "Muse"]);
});

it("warns only when a cell can be read in two ways", () => {
  expect(split("Muse, Gojira").ambiguous).toBe(false);
  expect(split("Muse, Gojira", ["Korn + Slipknot"]).ambiguous).toBe(true);
  expect(split("Froid, Moi + Muse").ambiguous).toBe(true);
  expect(split('"Froid, Moi" + Muse').ambiguous).toBe(false);
  expect(split("Tyler, The Creator", ["Korn + Slipknot"]).ambiguous).toBe(false);
});

it("reads back what it writes", () => {
  const lists = [["Froid, Moi"], ["Muse", "Froid, Moi"], ["A + B", "C; D"], ['Le "Trio", Live', '"Weird Al" Yankovic'], ["AC/DC"]];
  for (const bands of lists) for (const separator of [" + ", ", "] as const) expect(split(joinBands(bands, separator)).bands).toEqual(bands);
});
