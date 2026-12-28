import type { Gig } from "./api";
import { joinBands } from "./band-names";
import type { ImportedGig } from "./gig-import";
import type { Messages } from "./messages";
import { STYLE, toExcelDate, type Row, type Sheet } from "./xlsx-writer";

/** File name of the export and of the template, the same in every language. */
export const WORKBOOK_NAME = "showmory.xlsx";

const COLUMN = { artists: 0, venue: 7, date: 13, total: 14 };
const OTHER_INITIALS_COLUMN = 26; // "AA", right after Z

function gigsByYearRows(gigs: Gig[]): Row[] {
  const years = new Map<string, Gig[]>();
  for (const gig of [...gigs].sort((a, b) => a.date.localeCompare(b.date))) {
    const year = gig.date.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), gig]);
  }
  return [...years].flatMap(([year, yearGigs]) => [
    [{ column: COLUMN.artists, value: Number(year) }],
    ...yearGigs.map((gig): Row => [
      { column: COLUMN.artists, value: joinBands(gig.bands, " + ") },
      { column: COLUMN.venue, value: [gig.venue, gig.city].filter(Boolean).join(", ") },
      { column: COLUMN.date, value: toExcelDate(gig.date), style: STYLE.date },
    ]),
    [{ column: COLUMN.total, value: `TOTAL : ${yearGigs.length}`, style: STYLE.bold }],
  ]);
}

/** Same counting rule as the "most-seen bands" of the dashboard: one per appearance, exact name. */
function countBands(gigs: Gig[]) {
  const counts = new Map<string, number>();
  for (const band of gigs.flatMap((gig) => gig.bands)) counts.set(band, (counts.get(band) ?? 0) + 1);
  return [...counts]
    .map(([band, count]) => ({ band, count, label: `${band} : ${count}` }))
    .sort((a, b) => b.count - a.count || a.band.localeCompare(b.band, "fr"));
}

type BandCount = ReturnType<typeof countBands>[number];

function bandTableRows(bands: BandCount[]): Row[] {
  return [
    [{ column: 0, value: "GROUPES", style: STYLE.tableHeader }, { column: 1, value: "COMPTEUR", style: STYLE.tableHeader }],
    ...bands.map(({ label, count }, index): Row => {
      const style = index % 2 ? STYLE.tableStripe : STYLE.default;
      return [{ column: 0, value: label, style }, { column: 1, value: count, style }];
    }),
  ];
}

/** Band initials match the sheet's own column letters; digits and symbols go after Z. */
function bandsByInitial(bands: BandCount[]) {
  const columns = new Map<number, string[]>();
  for (const { band, label } of bands) {
    const index = band.trim().normalize("NFD").charAt(0).toUpperCase().charCodeAt(0) - 65;
    const column = index >= 0 && index < 26 ? index : OTHER_INITIALS_COLUMN;
    columns.set(column, [...(columns.get(column) ?? []), label]);
  }
  const sorted = [...columns].sort(([a], [b]) => a - b);
  const height = Math.max(0, ...sorted.map(([, labels]) => labels.length));
  const rows = Array.from({ length: height }, (_, row): Row =>
    sorted.flatMap(([column, labels]) => (row < labels.length ? [{ column, value: labels[row] }] : [])));
  const widths = new Map(sorted.map(([column, labels]) => [column, Math.max(12, ...labels.map((label) => label.length + 2))]));
  return { rows, widths };
}

/** Every field of the gigs, with the titles that the import recognises. */
function gigTable(gigs: ImportedGig[], t: Messages, separator: " + " | ", " = " + "): Sheet {
  const titles = [t.artists, t.date, t.venue, t.city, t.country, t.price, t.rating, t.review];
  const text = (column: number, value: string | null | undefined): Row => (value ? [{ column, value }] : []);
  const number = (column: number, value: number | null | undefined): Row => (value == null ? [] : [{ column, value }]);
  return {
    name: "Gigs",
    rows: [
      titles.map((value, column) => ({ column, value, style: STYLE.tableHeader })),
      ...gigs.map((gig): Row => [
        { column: 0, value: joinBands(gig.bands, separator) }, { column: 1, value: toExcelDate(gig.date), style: STYLE.date },
        ...text(2, gig.venue), ...text(3, gig.city), ...text(4, gig.country),
        ...number(5, gig.price), ...number(6, gig.rating), ...text(7, gig.review),
      ]),
    ],
    widths: new Map([40, 12, 28, 20, 16, 12, 10, 50].map((width, column) => [column, width])),
    frozenHeader: true,
  };
}

/** Workbook of the export: gigs by year, band ranking, bands by initial, then every field for a new import. */
export function gigsWorkbook(gigs: Gig[], t: Messages): Sheet[] {
  const bands = countBands(gigs);
  const { rows, widths } = bandsByInitial(bands);
  return [
    { name: "Feuil1", rows: gigsByYearRows(gigs), widths: new Map([[COLUMN.artists, 30], [COLUMN.date, 12], [COLUMN.total, 12]]) },
    { name: "Feuil2", rows: bandTableRows(bands), widths: new Map([[0, 50], [1, 20]]), frozenHeader: true, table: true },
    { name: "Feuil3", rows, widths },
    gigTable(gigs.map((gig) => ({ ...gig, price: gig.price == null ? null : Number(gig.price), rating: gig.rating ?? null, review: gig.review ?? null })), t),
  ];
}

/** Empty workbook to fill, with examples on a second sheet that the import does not read. */
export function templateWorkbook(t: Messages): Sheet[] {
  const examples: ImportedGig[] = [
    { bands: ["Architects", "Spiritbox"], date: "2024-05-18", venue: "Zénith", city: "Lille", country: "France", price: 45.5, rating: 4.5, review: t.importExampleReview },
    { bands: ["Phoenix"], date: "2019-07-05", venue: "Main Square Festival", city: "Arras", country: "France", price: null, rating: null, review: null },
  ];
  return [gigTable([], t), { ...gigTable(examples, t, ", "), name: t.importExample }];
}
