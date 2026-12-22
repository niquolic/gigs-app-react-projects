import { strToU8, zipSync } from "fflate";
import type { Gig } from "@gigs/shared/types/gig";

type Cell = { column: number; value: string | number; style?: number };
type Row = Cell[];

// Indexes of <cellXfs> in STYLES.
const STYLE = { default: 0, bold: 1, date: 2, tableHeader: 3, tableStripe: 4 };
const COLUMN = { artists: 0, venue: 7, date: 13, total: 14 };
const OTHER_INITIALS_COLUMN = 26; // "AA", right after Z

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml";

const STYLES = `${XML}<styleSheet xmlns="${MAIN_NS}">
<numFmts count="1"><numFmt numFmtId="164" formatCode="d/m/yyyy"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF356854"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF6F8F9"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function escapeXml(text: string) {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function columnName(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26));
  return index < 26 ? letter : columnName(Math.floor(index / 26) - 1) + letter;
}

function sheetXml(rows: Row[], widths: Map<number, number>, options: { frozenHeader?: boolean; table?: boolean } = {}) {
  const cols = [...widths].map(([index, width]) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("");
  const data = rows.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map(({ column, value, style = STYLE.default }) => {
    const attributes = `r="${columnName(column)}${rowIndex + 1}" s="${style}"`;
    return typeof value === "number"
      ? `<c ${attributes}><v>${value}</v></c>`
      : `<c ${attributes} t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
  }).join("")}</row>`).join("");
  const pane = options.frozenHeader ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : "";
  return `${XML}<worksheet xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews>`
    + `${cols && `<cols>${cols}</cols>`}<sheetData>${data}</sheetData>${options.table ? '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>' : ""}</worksheet>`;
}

/** Excel stores a date as a day count; UTC keeps it independent from the browser's time zone. */
function toExcelDate(isoDate: string) {
  return Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`) / 86_400_000 + 25_569;
}

function gigsByYearRows(gigs: Gig[]): Row[] {
  const years = new Map<string, Gig[]>();
  for (const gig of [...gigs].sort((a, b) => a.date.localeCompare(b.date))) {
    const year = gig.date.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), gig]);
  }
  return [...years].flatMap(([year, yearGigs]) => [
    [{ column: COLUMN.artists, value: Number(year) }],
    ...yearGigs.map((gig): Row => [
      { column: COLUMN.artists, value: gig.bands.join(" + ") },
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

/** Builds the .xlsx workbook: gigs by year, band ranking, then bands by initial. */
export function buildGigsWorkbook(gigs: Gig[]) {
  const bands = countBands(gigs);
  const initials = bandsByInitial(bands);
  const sheets = [
    sheetXml(gigsByYearRows(gigs), new Map([[COLUMN.artists, 30], [COLUMN.date, 12], [COLUMN.total, 12]])),
    sheetXml(bandTableRows(bands), new Map([[0, 50], [1, 20]]), { frozenHeader: true, table: true }),
    sheetXml(initials.rows, initials.widths),
  ];
  const tableRange = `A1:B${bands.length + 1}`;

  const files: Record<string, string> = {
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CONTENT_TYPE}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CONTENT_TYPE}.styles+xml"/><Override PartName="/xl/tables/table1.xml" ContentType="${CONTENT_TYPE}.table+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CONTENT_TYPE}.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${XML}<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheets>${sheets.map((_, i) => `<sheet name="Feuil${i + 1}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${XML}<Relationships xmlns="${PACKAGE_REL_NS}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL_NS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${REL_NS}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": STYLES,
    "xl/worksheets/_rels/sheet2.xml.rels": `${XML}<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/table" Target="../tables/table1.xml"/></Relationships>`,
    "xl/tables/table1.xml": `${XML}<table xmlns="${MAIN_NS}" id="1" name="Tableau1" displayName="Tableau1" ref="${tableRange}" totalsRowShown="0"><autoFilter ref="${tableRange}"/><tableColumns count="2"><tableColumn id="1" name="GROUPES"/><tableColumn id="2" name="COMPTEUR"/></tableColumns></table>`,
  };
  sheets.forEach((sheet, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = sheet; });

  return zipSync(Object.fromEntries(Object.entries(files).map(([path, xml]) => [path, strToU8(xml)])));
}

export function downloadGigsWorkbook(gigs: Gig[]) {
  const blob = new Blob([buildGigsWorkbook(gigs)], { type: `${CONTENT_TYPE}.sheet` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "concerts.xlsx";
  link.click();
  // Some browsers read the blob after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
