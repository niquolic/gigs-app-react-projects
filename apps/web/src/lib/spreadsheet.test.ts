import { expect, it } from "vitest";
import type { Gig } from "./api";
import { readCsv } from "./csv-reader";
import { readGigs, readTables } from "./gig-import";
import { gigsWorkbook, templateWorkbook } from "./gigs-workbook";
import { messages } from "./messages";
import { readSpreadsheet } from "./spreadsheet";
import { buildWorkbook } from "./xlsx-writer";
import { readXlsx } from "./xlsx-reader";

const GIGS = [
  { id: "1", bands: ["Muse", "Tyler, The Creator"], venue: "Olympia", city: "Paris", country: "France", date: "2024-05-02T00:00:00Z", price: 45.5, rating: 4.5, review: "Énorme <son> & \"fosse\"\nDeux rappels" },
  { id: "3", bands: ["Froid, Moi"], venue: "Zénith", city: "Lille", country: "France", date: "2020-12-31T00:00:00Z", price: null, rating: null, review: null },
  { id: "2", bands: ["Phœnix"], venue: "Zénith", city: "Lille", country: "France", date: "2019-12-31T00:00:00Z", price: null, rating: null, review: null },
] as unknown as Gig[];

it("reads its own export back without losing anything", () => {
  const { tables, best } = readTables(readXlsx(buildWorkbook(gigsWorkbook(GIGS, messages.fr))));
  expect(best).toBe(3);
  const gigs = readGigs(tables[best], tables[best].columns, []).map((row) => row.gig);
  expect(gigs).toEqual(GIGS.map(({ bands, venue, city, country, date, price, rating, review }) => ({ bands, venue, city, country, date: date.slice(0, 10), price, rating, review })));
});

it("offers a template that starts empty, in each language", () => {
  for (const t of [messages.fr, messages.en]) {
    const { tables, best } = readTables(readXlsx(buildWorkbook(templateWorkbook(t))));
    expect(best).toBe(0);
    expect(Object.values(tables[0].columns)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(tables[0].rows).toHaveLength(0);
    expect(readGigs(tables[1], tables[1].columns, [])).toMatchObject([{ gig: { bands: ["Architects", "Spiritbox"] } }, { gig: { bands: ["Phoenix"] } }]);
  }
});

const bytes = (text: string) => new TextEncoder().encode(text);

it("reads CSV files with quotes, whatever the delimiter", () => {
  expect(readCsv(bytes('\uFEFFArtiste;Avis\r\nMuse;"Un ""rappel""; puis\ndeux"\r\n'))).toEqual([["Artiste", "Avis"], ["Muse", 'Un "rappel"; puis\ndeux']]);
  expect(readCsv(bytes("Artist,City\nMuse,Paris"))).toEqual([["Artist", "City"], ["Muse", "Paris"]]);
  expect(readCsv(bytes("Artist\tCity\nMuse\tParis"))).toEqual([["Artist", "City"], ["Muse", "Paris"]]);
});

it("reads CSV files saved by an old Excel", () => {
  expect(readCsv(new Uint8Array([0x42, 0xe9, 0x79, 0x3b, 0x31]))).toEqual([["Béy", "1"]]);
});

it("explains why a file cannot be read", async () => {
  await expect(readSpreadsheet(new File(["x"], "old.xls"))).rejects.toMatchObject({ problem: "fileUnsupported" });
  await expect(readSpreadsheet(new File(["not a zip"], "broken.xlsx"))).rejects.toMatchObject({ problem: "fileUnreadable" });
  await expect(readSpreadsheet(new File(["\n\n"], "empty.csv"))).rejects.toMatchObject({ problem: "fileEmpty" });
  await expect(readSpreadsheet(new File([new Uint8Array(5_000_001)], "big.csv"))).rejects.toMatchObject({ problem: "fileTooBig" });
});
