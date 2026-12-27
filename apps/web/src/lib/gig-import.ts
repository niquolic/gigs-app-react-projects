import type { Gig, KnownPlaces } from "./api";
import { bandSplitter } from "./band-names";
import { isUpcoming } from "./format";
import type { Sheet } from "./spreadsheet";
import { normalize } from "./text";
import { excelDate } from "./xlsx-reader";

export const IMPORT_FIELDS = ["bands", "date", "venue", "city", "country", "price", "rating", "review"] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];
/** A gig cannot be saved without them. */
export const REQUIRED_FIELDS: ReadonlySet<ImportField> = new Set(["bands", "date", "venue", "city", "country"]);
/** Column of each field, or null when the file does not have it. */
export type Columns = Record<ImportField, number | null>;
export type Table = { name: string; headers: string[]; rows: { line: number; cells: string[] }[]; columns: Columns };

export type ImportedGig = { bands: string[]; date: string; venue: string; city: string; country: string; price: number | null; rating: number | null; review: string | null };
export type ImportWarning = "bandsAmbiguous" | "priceUnread" | "ratingUnread" | "reviewCut";
export type ImportRow = { line: number; gig: ImportedGig; warnings: ImportWarning[] };

export const MAX_IMPORT = 2000;
const MAX_NAME = 200;
const MAX_REVIEW = 2000;
const MAX_BANDS = 100;
const HEADER_SEARCH_ROWS = 10;

const HEADERS: Record<ImportField, string[]> = {
  bands: ["artistes", "artiste", "artists", "artist", "groupes", "groupe", "bands", "band"],
  date: ["date", "jour", "day"],
  venue: ["lieu", "salle", "venue", "place", "festival"],
  city: ["ville", "city", "town"],
  country: ["pays", "country"],
  price: ["prix", "price", "tarif", "cout", "cost"],
  rating: ["note", "rating", "etoiles", "stars"],
  review: ["avis", "review", "commentaire", "commentaires", "comment", "comments", "notes"],
};

const NO_COLUMNS: Columns = { bands: null, date: null, venue: null, city: null, country: null, price: null, rating: null, review: null };
const headerWords = (header: string) => normalize(header).split(/[^a-z]+/).filter(Boolean);

/** Exact titles first ("Lieu"), then titles that contain one ("Lieu du concert"). */
function columnsFromHeaders(headers: string[]): Columns {
  const columns = { ...NO_COLUMNS };
  const taken = new Set<number>();
  const assign = (matches: (words: string[], names: string[]) => boolean) => {
    for (const field of IMPORT_FIELDS) {
      if (columns[field] !== null) continue;
      const index = headers.findIndex((header, column) => !taken.has(column) && matches(headerWords(header), HEADERS[field]));
      if (index >= 0) { columns[field] = index; taken.add(index); }
    }
  };
  assign((words, names) => words.length === 1 && names.includes(words[0]));
  assign((words, names) => words.some((word) => names.includes(word)));
  return columns;
}

/** Without titles: the column of dates, then the first texts, in the usual order. */
function columnsFromContent(rows: string[][]): Columns {
  const width = Math.max(0, ...rows.map((row) => row.length));
  const share = (column: number, test: (value: string) => boolean) => {
    const values = rows.map((row) => row[column]).filter(Boolean);
    return values.length ? values.filter(test).length / values.length : 0;
  };
  const indexes = Array.from({ length: width }, (_, column) => column);
  const date = indexes.find((column) => share(column, (value) => parseDate(value, "dmy") !== "" || parseDate(value, "mdy") !== "") > 0.6) ?? null;
  if (date === null) return NO_COLUMNS;
  // Titles and totals between the gigs have no date.
  const gigs = rows.filter((row) => row[date]);
  const texts = indexes.filter((column) => column !== date && gigs.some((row) => /\p{L}/u.test(row[column] ?? "")));
  const [bands = null, venue = null, city = null, country = null] = texts;
  return { ...NO_COLUMNS, date, bands, venue, city, country };
}

function readTable({ name, rows }: Sheet): Table & { titled: boolean } {
  const header = rows.slice(0, HEADER_SEARCH_ROWS).findIndex((row) => {
    const columns = columnsFromHeaders(row);
    return columns.bands !== null && Object.values(columns).filter((column) => column !== null).length >= 2
      && !row.some((value) => parseDate(value, "dmy"));
  });
  const titled = header >= 0;
  const width = Math.max(0, ...rows.map((row) => row.length));
  const content = rows.map((cells, index) => ({ line: index + 1, cells })).slice(header + 1).filter(({ cells }) => cells.some(Boolean));
  return {
    name, titled,
    headers: Array.from({ length: width }, (_, column) => (titled && rows[header][column]) || `${column + 1}`),
    rows: content,
    columns: titled ? columnsFromHeaders(rows[header]) : columnsFromContent(rows),
  };
}

/** Reads every sheet and finds the one that holds the gigs. */
export function readTables(sheets: Sheet[]): { tables: Table[]; best: number } {
  const tables = sheets.map(readTable);
  const titled = tables.findIndex((table) => table.titled);
  return { tables, best: titled >= 0 ? titled : Math.max(0, tables.findIndex((table) => table.columns.date !== null)) };
}

type DateOrder = "dmy" | "mdy";
const MONTHS = [
  ["janvier", "january", "janv", "jan"], ["fevrier", "february", "fevr", "feb", "fev"], ["mars", "march", "mar"], ["avril", "april", "avr", "apr"],
  ["mai", "may"], ["juin", "june", "jun"], ["juillet", "july", "juil", "jul"], ["aout", "august", "aug"],
  ["septembre", "september", "sept", "sep"], ["octobre", "october", "oct"], ["novembre", "november", "nov"], ["decembre", "december", "dec"],
];

function isoDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid = year >= 1900 && year <= 2100 && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return valid ? date.toISOString().slice(0, 10) : "";
}

/** "26" is 2026 and "87" is 1987. */
const fullYear = (year: string) => (year.length > 2 ? Number(year) : Number(year) + (Number(year) > (new Date().getFullYear() % 100) + 5 ? 1900 : 2000));

/** YYYY-MM-DD, or an empty text when this is not a date. */
export function parseDate(value: string, order: DateOrder): string {
  const text = normalize(value).replace(/[\sT]+\d{1,2}[:h]\d{2}.*$/i, "");
  const iso = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (iso) return isoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const numeric = text.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})$/);
  if (numeric) {
    const [first, second] = [Number(numeric[1]), Number(numeric[2])];
    return order === "dmy" ? isoDate(fullYear(numeric[3]), second, first) : isoDate(fullYear(numeric[3]), first, second);
  }
  const words = text.replace(/[,.]/g, " ").split(/\s+/);
  const month = MONTHS.findIndex((names) => words.some((word) => names.includes(word))) + 1;
  if (!month) return "";
  const numbers = words.map((word) => word.match(/^(\d{1,4})(?:er|st|nd|rd|th)?$/)?.[1]).filter((word) => word !== undefined);
  return numbers.length === 2 ? isoDate(fullYear(numbers[1]), month, Number(numbers[0])) : "";
}

/** 04/05/2024 can be read both ways: the other dates of the column tell which one it is. */
function dateOrder(values: string[]): DateOrder {
  const read = (order: DateOrder) => values.filter((value) => parseDate(value, order)).length;
  return read("mdy") > read("dmy") ? "mdy" : "dmy";
}

function parseNumber(value: string) {
  const text = value.replace(/[^\d.,-]/g, "");
  // The last separator is the decimal one: "1.234,50" and "1,234.50" are the same amount.
  const decimal = Math.max(text.lastIndexOf(","), text.lastIndexOf("."));
  const digits = decimal < 0 ? text : `${text.slice(0, decimal).replace(/[.,]/g, "")}.${text.slice(decimal + 1)}`;
  return /^\d+(\.\d*)?$|^\.\d+$/.test(digits) ? Number(digits) : null;
}

function parsePrice(value: string) {
  if (/^(gratuit|free|offert)/.test(normalize(value))) return 0;
  const price = parseNumber(value);
  return price !== null && price <= 1_000_000 ? Math.round(price * 100) / 100 : null;
}

/** On 5 by half star. "9/10" and "★★★★" are understood. */
function parseRating(value: string) {
  const stars = value.match(/★/g)?.length;
  const [note, scale] = value.split("/");
  const points = stars ? stars + (/½/.test(value) ? 0.5 : 0) : parseNumber(note);
  const maximum = scale ? parseNumber(scale) : 5;
  if (points === null || !maximum || points > maximum) return null;
  return Math.round((points / maximum) * 10) / 2;
}

/** Reuses the spelling already known, so that the statistics stay grouped. */
class Spellings {
  private readonly known = new Map<string, string>();
  constructor(names: string[]) { names.forEach((name) => this.of(name)); }
  of(name: string) {
    const key = normalize(name);
    if (!key) return "";
    if (!this.known.has(key)) this.known.set(key, name.replace(/\s+/g, " ").trim());
    return this.known.get(key)!;
  }
}

/** Turns the lines of the file into gigs. Lines without any gig, such as totals, are left out. */
export function readGigs({ rows }: Table, columns: Columns, gigs: Gig[]): ImportRow[] {
  const cell = (cells: string[], field: ImportField) => (columns[field] === null ? "" : cells[columns[field]] ?? "");
  const order = dateOrder(rows.map(({ cells }) => cell(cells, "date")));
  const bandsOf = bandSplitter(rows.map(({ cells }) => cell(cells, "bands")), gigs.flatMap((gig) => gig.bands));
  const spellings = {
    band: new Spellings(gigs.flatMap((gig) => gig.bands)), venue: new Spellings(gigs.map((gig) => gig.venue ?? "")),
    city: new Spellings(gigs.map((gig) => gig.city ?? "")), country: new Spellings(gigs.map((gig) => gig.country ?? "")),
  };

  return rows.flatMap(({ line, cells }) => {
    if (IMPORT_FIELDS.filter((field) => cell(cells, field)).length < 2) return [];
    const warnings: ImportWarning[] = [];
    const { bands, ambiguous } = bandsOf(cell(cells, "bands"));
    if (ambiguous) warnings.push("bandsAmbiguous");
    const rawDate = cell(cells, "date");
    // A day count, when the column was not formatted as a date.
    const serial = /^\d{5}(\.\d+)?$/.test(rawDate) ? Number(rawDate) : 0;
    const date = serial ? excelDate(serial) : parseDate(rawDate, order);

    let venue = cell(cells, "venue");
    let city = cell(cells, "city");
    if (columns.city === null && venue.includes(", ")) {
      const comma = venue.lastIndexOf(", ");
      city = venue.slice(comma + 2);
      venue = venue.slice(0, comma);
    }
    const price = cell(cells, "price") ? parsePrice(cell(cells, "price")) : null;
    if (price === null && cell(cells, "price")) warnings.push("priceUnread");
    const rating = cell(cells, "rating") ? parseRating(cell(cells, "rating")) : null;
    if (rating === null && cell(cells, "rating")) warnings.push("ratingUnread");
    const review = cell(cells, "review");
    if (review.length > MAX_REVIEW) warnings.push("reviewCut");
    const upcoming = date !== "" && isUpcoming(date);

    return [{
      line, warnings,
      gig: {
        bands: [...new Set(bands.map((band) => spellings.band.of(band)))], date,
        venue: spellings.venue.of(venue), city: spellings.city.of(city), country: spellings.country.of(cell(cells, "country")),
        price, rating: upcoming ? null : rating || null, review: upcoming ? null : review.slice(0, MAX_REVIEW) || null,
      },
    }];
  });
}

/** Places already known, by normalized name. */
export type Places = { venues: Map<string, { city: string; country: string }>; countries: Map<string, string> };
export const noPlaces = (): Places => ({ venues: new Map(), countries: new Map() });

/** Places of these gigs. A name that exists in two cities is not known: guessing could be wrong. */
export function placesOf(gigs: { venue?: string | null; city?: string | null; country?: string | null }[]): Places {
  const venues = new Map<string, { city: string; country: string } | null>();
  const countries = new Map<string, string | null>();
  for (const { venue, city, country } of gigs) {
    if (!city || !country) continue;
    const cityKey = normalize(city);
    const knownCountry = countries.get(cityKey);
    countries.set(cityKey, knownCountry === undefined || (knownCountry && normalize(knownCountry) === normalize(country)) ? country : null);
    if (!venue) continue;
    const venueKey = normalize(venue);
    const knownVenue = venues.get(venueKey);
    venues.set(venueKey, knownVenue === undefined || (knownVenue && normalize(knownVenue.city) === cityKey) ? { city, country } : null);
  }
  const known = <T>(map: Map<string, T | null>) => new Map([...map].filter((entry): entry is [string, T] => entry[1] !== null));
  return { venues: known(venues), countries: known(countries) };
}

/** Later places win over earlier ones. */
export const mergePlaces = (...all: Places[]): Places => ({
  venues: new Map(all.flatMap((places) => [...places.venues])),
  countries: new Map(all.flatMap((places) => [...places.countries])),
});

export const placesFrom = ({ venues, countries }: KnownPlaces): Places => ({
  venues: new Map(venues.map(({ name, city, country }) => [normalize(name), { city, country }])),
  countries: new Map(Object.entries(countries).map(([city, country]) => [normalize(city), country])),
});

/** Fills the missing cities and countries. What the file says is never changed. */
export function completeGig(gig: ImportedGig, places: Places): ImportedGig {
  const venue = places.venues.get(normalize(gig.venue));
  const city = gig.city || venue?.city || "";
  const sameCity = venue && normalize(venue.city) === normalize(city);
  const country = gig.country || (sameCity ? venue.country : "") || places.countries.get(normalize(city)) || "";
  return city === gig.city && country === gig.country ? gig : { ...gig, city, country };
}

/** Fields that the user still has to fill. */
export function missingFields(gig: ImportedGig): ImportField[] {
  const missing: ImportField[] = [];
  if (!gig.bands.length || gig.bands.length > MAX_BANDS || gig.bands.some((band) => band.length > MAX_NAME)) missing.push("bands");
  if (!gig.date) missing.push("date");
  for (const field of ["venue", "city", "country"] as const) if (!gig[field] || gig[field].length > MAX_NAME) missing.push(field);
  return missing;
}

/** Lines of the gigs already saved, or already in the file: same day and at least one artist in common. */
export function findDuplicates(rows: { line: number; gig: ImportedGig }[], gigs: Gig[]): Set<number> {
  const keys = ({ date, bands }: { date: string; bands: string[] }) => bands.map((band) => `${date.slice(0, 10)}|${normalize(band)}`);
  const seen = new Set(gigs.flatMap(keys));
  const duplicates = new Set<number>();
  for (const { line, gig } of rows) {
    if (!gig.date) continue;
    if (keys(gig).some((key) => seen.has(key))) duplicates.add(line);
    keys(gig).forEach((key) => seen.add(key));
  }
  return duplicates;
}
