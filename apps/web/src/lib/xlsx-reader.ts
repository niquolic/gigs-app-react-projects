import { strFromU8, unzipSync } from "fflate";
import type { Sheet } from "./spreadsheet";

const MAX_UNZIPPED_BYTES = 60_000_000;
const MAX_COLUMNS = 100;
const DAY_MS = 86_400_000;
/** Day 0 of Excel, for the two calendars it knows. */
const EPOCHS = { 1900: Date.UTC(1899, 11, 30), 1904: Date.UTC(1904, 0, 1) };

// Local names: some programs write "x:row" instead of "row".
const byName = (parent: Document | Element, name: string) => [...parent.getElementsByTagName("*")].filter((element) => element.localName === name);
const childrenByName = (parent: Element, name: string) => [...parent.children].filter((child) => child.localName === name);

function parseXml(xml: string) {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (byName(document, "parsererror").length) throw new Error("Invalid XML");
  return document;
}

/** Unzips only what is needed, and refuses files that would fill the memory. */
function unzip(bytes: Uint8Array) {
  let total = 0;
  const files = unzipSync(bytes, {
    filter: (file) => {
      if (!/^xl\/.*\.(xml|rels)$/.test(file.name)) return false;
      total += file.originalSize;
      if (total > MAX_UNZIPPED_BYTES) throw new Error("File too big");
      return true;
    },
  });
  return (path: string) => (files[path] ? parseXml(strFromU8(files[path])) : null);
}

/** Text of a shared or inline string, without the pronunciation guides of Asian languages. */
const richText = (element: Element) => byName(element, "t").filter((text) => text.parentElement?.localName !== "rPh").map((text) => text.textContent ?? "").join("");

const BUILT_IN_DATES = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58]);
/** A format with a day or a year, once its literal texts, colours and conditions are removed. */
const isDateFormat = (code: string) => /[dy]/i.test(code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ""));

/** For each cell style, whether it shows a number as a date. */
function dateStyles(styles: Document | null): boolean[] {
  if (!styles) return [];
  const custom = new Map(byName(styles, "numFmt").map((format) => [format.getAttribute("numFmtId"), isDateFormat(format.getAttribute("formatCode") ?? "")]));
  const [cellFormats] = byName(styles, "cellXfs");
  return cellFormats ? childrenByName(cellFormats, "xf").map((format) => {
    const id = format.getAttribute("numFmtId");
    return custom.get(id) ?? BUILT_IN_DATES.has(Number(id));
  }) : [];
}

function columnIndex(reference: string | null) {
  const letters = reference?.match(/^[A-Z]+/)?.[0];
  return letters ? [...letters].reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0) - 1 : null;
}

export function excelDate(serial: number, epoch = EPOCHS[1900]) {
  return new Date(epoch + Math.floor(serial) * DAY_MS).toISOString().slice(0, 10);
}

export function readXlsx(bytes: Uint8Array): Sheet[] {
  const read = unzip(bytes);
  const workbook = read("xl/workbook.xml");
  const relations = read("xl/_rels/workbook.xml.rels");
  if (!workbook || !relations) throw new Error("Not a workbook");
  const strings = read("xl/sharedStrings.xml");
  const shared = strings ? byName(strings, "si").map(richText) : [];
  const isDate = dateStyles(read("xl/styles.xml"));
  const date1904 = ["1", "true"].includes(byName(workbook, "workbookPr")[0]?.getAttribute("date1904") ?? "");
  const epoch = EPOCHS[date1904 ? 1904 : 1900];
  const targets = new Map(byName(relations, "Relationship").map((relation) => {
    const target = relation.getAttribute("Target") ?? "";
    return [relation.getAttribute("Id"), target.startsWith("/") ? target.slice(1) : `xl/${target}`];
  }));

  function cellText(cell: Element) {
    const type = cell.getAttribute("t") ?? "n";
    if (type === "inlineStr") return richText(cell);
    const value = childrenByName(cell, "v")[0]?.textContent ?? "";
    if (type === "s") return shared[Number(value)] ?? "";
    if (type === "e" || value === "") return "";
    if (type === "d") return value.slice(0, 10);
    if (type === "n" && isDate[Number(cell.getAttribute("s") ?? 0)] && Number(value) >= 1) return excelDate(Number(value), epoch);
    return value;
  }

  return byName(workbook, "sheet").flatMap((sheet) => {
    const relationId = [...sheet.attributes].find((attribute) => attribute.localName === "id" || attribute.name.endsWith(":id"))?.value ?? "";
    const content = read(targets.get(relationId) ?? "");
    if (!content) return [];
    const rows = byName(content, "row").map((row) => {
      const values: string[] = [];
      for (const cell of childrenByName(row, "c")) {
        const column = columnIndex(cell.getAttribute("r")) ?? values.length;
        if (column < MAX_COLUMNS) values[column] = cellText(cell).trim();
      }
      return Array.from(values, (value) => value ?? "");
    });
    return [{ name: sheet.getAttribute("name") ?? "", rows }];
  });
}
