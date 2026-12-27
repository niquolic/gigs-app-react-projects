import { describe, expect, it } from "vitest";
import type { Gig } from "./api";
import { completeGig, findDuplicates, mergePlaces, missingFields, noPlaces, parseDate, placesOf, readGigs, readTables } from "./gig-import";

const read = (rows: string[][], gigs: Gig[] = []) => {
  const { tables: [table] } = readTables([{ name: "", rows }]);
  return readGigs(table, table.columns, gigs);
};
const HEADERS = ["Artistes", "Date du concert", "Salle", "Ville", "Pays", "Prix (€)", "Note /5", "Commentaires"];

describe("columns", () => {
  it("recognises titles in French and in English, in any order", () => {
    expect(readTables([{ name: "", rows: [["My gigs"], ["City", "Venue", "Date", "Artist", "Price paid"]] }]).tables[0].columns)
      .toMatchObject({ city: 0, venue: 1, date: 2, bands: 3, price: 4, country: null });
    expect(Object.values(readTables([{ name: "", rows: [HEADERS] }]).tables[0].columns)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it("reads a list without titles, with years and totals between the gigs", () => {
    const rows = [["2006"], ["Johnny Hallyday + Christophe Maé", "", "Orange Vélodrome, Marseille", "2006-07-16"], ["", "", "", "", "TOTAL : 1"], ["2007"], ["Muse", "", "Parc des Princes, Paris", "2007-06-23"]];
    expect(read(rows).map(({ line, gig }) => [line, gig.bands, gig.venue, gig.city, gig.date])).toEqual([
      [2, ["Johnny Hallyday", "Christophe Maé"], "Orange Vélodrome", "Marseille", "2006-07-16"],
      [5, ["Muse"], "Parc des Princes", "Paris", "2007-06-23"],
    ]);
  });
});

describe("values", () => {
  it("reads dates as people write them", () => {
    for (const value of ["2024-05-04", "4/5/2024", "04.05.24", "4 mai 2024", "samedi 4 mai 2024", "4th May 2024", "May 4, 2024", "04/05/2024 20:30"]) expect(parseDate(value, "dmy")).toBe("2024-05-04");
    expect(parseDate("16/07/87", "dmy")).toBe("1987-07-16");
    for (const value of ["31/02/2024", "2024", "bientôt", ""]) expect(parseDate(value, "dmy")).toBe("");
  });

  it("finds the order of the days and months with the whole column", () => {
    expect(read([["Artist", "Date"], ["Muse", "05/04/2024"], ["Gojira", "05/18/2024"]]).map((row) => row.gig.date)).toEqual(["2024-05-04", "2024-05-18"]);
  });

  it("reads prices, ratings and reviews, and says what it could not read", () => {
    const line = (price: string, rating: string) => ["Muse", "4/5/2024", "Olympia", "Paris", "France", price, rating, "Top"];
    const rows = read([HEADERS, line("45,50 €", "4,5"), line("1.234,50", "9/10"), line("gratuit", "★★★★"), line("cher", "génial"), line("", "")]);
    expect(rows.map(({ gig }) => [gig.price, gig.rating])).toEqual([[45.5, 4.5], [1234.5, 4.5], [0, 4], [null, null], [null, null]]);
    expect(rows.map(({ warnings }) => warnings)).toEqual([[], [], [], ["priceUnread", "ratingUnread"], []]);
  });

  it("does not rate a gig that has not happened yet", () => {
    expect(read([HEADERS, ["Muse", "4/5/2090", "Olympia", "Paris", "France", "", "5", "Top"]])[0].gig).toMatchObject({ rating: null, review: null });
  });

  it("reuses the spelling of the user", () => {
    const own = [{ id: "1", bands: ["Béyoncé"], venue: "Olympia", city: "Paris", country: "France", date: "2020-01-01" }] as unknown as Gig[];
    expect(read([HEADERS, ["BEYONCE", "4/5/2024", "olympia", "PARIS", "france"]], own)[0].gig).toMatchObject({ bands: ["Béyoncé"], venue: "Olympia", city: "Paris", country: "France" });
  });
});

const gig = { bands: ["Muse"], date: "2024-05-04", venue: "Olympia", city: "Paris", country: "France", price: null, rating: null, review: null };

it("completes places that are known for sure, and never changes the file", () => {
  const places = placesOf([gig, { venue: "Zénith", city: "Lille", country: "France" }, { venue: "Zénith", city: "Paris", country: "France" }]);
  expect(completeGig({ ...gig, venue: "OLYMPIA", city: "", country: "" }, places)).toMatchObject({ city: "Paris", country: "France" });
  expect(completeGig({ ...gig, venue: "Zénith", city: "", country: "" }, places)).toMatchObject({ city: "", country: "" });
  expect(completeGig({ ...gig, city: "Lille", country: "" }, places).country).toBe("France");
  expect(completeGig({ ...gig, city: "Paris", country: "Texas" }, places).country).toBe("Texas");
  expect(completeGig({ ...gig, city: "Gand", country: "" }, mergePlaces(places, { ...noPlaces(), countries: new Map([["gand", "Belgique"]]) })).country).toBe("Belgique");
});

it("lists what is missing", () => {
  expect(missingFields(gig)).toEqual([]);
  expect(missingFields({ ...gig, bands: [], date: "", city: "", country: "x".repeat(201) })).toEqual(["bands", "date", "city", "country"]);
});

it("finds duplicates with the saved gigs and inside the file", () => {
  const saved = [{ id: "1", ...gig, date: "2024-05-04T00:00:00Z" }] as unknown as Gig[];
  const rows = [{ ...gig, bands: ["Gojira", "MUSE"] }, { ...gig, date: "2024-05-05" }, { ...gig, date: "2024-05-05" }, { ...gig, bands: ["Gojira"], date: "2024-05-06" }].map((item, line) => ({ line, gig: item }));
  expect([...findDuplicates(rows, saved)]).toEqual([0, 2]);
});
