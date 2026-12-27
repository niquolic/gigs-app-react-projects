import { strToU8, zipSync } from "fflate";

export type Cell = { column: number; value: string | number; style?: number };
export type Row = Cell[];
export type Sheet = {
  name: string;
  rows: Row[];
  /** Width of the columns, by index. */
  widths: Map<number, number>;
  frozenHeader?: boolean;
  /** Turns the rows into a filterable table. The first row holds its titles. */
  table?: boolean;
};

// Indexes of <cellXfs> in STYLES.
export const STYLE = { default: 0, bold: 1, date: 2, tableHeader: 3, tableStripe: 4 };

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

function sheetXml({ rows, widths, frozenHeader, table }: Sheet) {
  const cols = [...widths].map(([index, width]) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("");
  const data = rows.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map(({ column, value, style = STYLE.default }) => {
    const attributes = `r="${columnName(column)}${rowIndex + 1}" s="${style}"`;
    return typeof value === "number"
      ? `<c ${attributes}><v>${value}</v></c>`
      : `<c ${attributes} t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
  }).join("")}</row>`).join("");
  const pane = frozenHeader ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : "";
  return `${XML}<worksheet xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews>`
    + `${cols && `<cols>${cols}</cols>`}<sheetData>${data}</sheetData>${table ? '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>' : ""}</worksheet>`;
}

/** Excel stores a date as a day count; UTC keeps it independent from the browser's time zone. */
export function toExcelDate(isoDate: string) {
  return Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`) / 86_400_000 + 25_569;
}

/** Builds the bytes of an .xlsx file. */
export function buildWorkbook(sheets: Sheet[]) {
  const files: Record<string, string> = {
    "_rels/.rels": `${XML}<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${XML}<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheets>${sheets.map(({ name }, i) => `<sheet name="${escapeXml(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${XML}<Relationships xmlns="${PACKAGE_REL_NS}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL_NS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${REL_NS}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": STYLES,
  };
  const overrides = [["workbook.xml", "sheet.main"], ["styles.xml", "styles"]];
  sheets.forEach((sheet, i) => {
    const number = i + 1;
    files[`xl/worksheets/sheet${number}.xml`] = sheetXml(sheet);
    overrides.push([`worksheets/sheet${number}.xml`, "worksheet"]);
    if (!sheet.table) return;
    const titles = sheet.rows[0];
    const range = `A1:${columnName(titles.length - 1)}${sheet.rows.length}`;
    files[`xl/worksheets/_rels/sheet${number}.xml.rels`] = `${XML}<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/table" Target="../tables/table${number}.xml"/></Relationships>`;
    files[`xl/tables/table${number}.xml`] = `${XML}<table xmlns="${MAIN_NS}" id="${number}" name="Tableau${number}" displayName="Tableau${number}" ref="${range}" totalsRowShown="0"><autoFilter ref="${range}"/><tableColumns count="${titles.length}">${titles.map(({ value }, column) => `<tableColumn id="${column + 1}" name="${escapeXml(String(value))}"/>`).join("")}</tableColumns></table>`;
    overrides.push([`tables/table${number}.xml`, "table"]);
  });
  files["[Content_Types].xml"] = `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${overrides.map(([path, type]) => `<Override PartName="/xl/${path}" ContentType="${CONTENT_TYPE}.${type}+xml"/>`).join("")}</Types>`;
  return zipSync(Object.fromEntries(Object.entries(files).map(([path, xml]) => [path, strToU8(xml)])));
}

export function downloadWorkbook(sheets: Sheet[], fileName: string) {
  const blob = new Blob([buildWorkbook(sheets)], { type: `${CONTENT_TYPE}.sheet` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers read the blob after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
