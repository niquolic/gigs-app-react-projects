import { readCsv } from "./csv-reader";
import { readXlsx } from "./xlsx-reader";

/** Every value as text. Dates of Excel cells are written YYYY-MM-DD. */
export type Sheet = { name: string; rows: string[][] };
export type FileProblem = "fileTooBig" | "fileUnsupported" | "fileUnreadable" | "fileEmpty";

export class SpreadsheetError extends Error {
  constructor(readonly problem: FileProblem) { super(problem); }
}

const MAX_FILE_BYTES = 5_000_000;
export const ACCEPTED_FILES = ".xlsx,.csv,.tsv,.txt";

/** Reads the file on the device: it is never sent. Empty sheets are left out. */
export async function readSpreadsheet(file: File): Promise<Sheet[]> {
  if (file.size > MAX_FILE_BYTES) throw new SpreadsheetError("fileTooBig");
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ACCEPTED_FILES.split(",").includes(`.${extension}`)) throw new SpreadsheetError("fileUnsupported");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let sheets: Sheet[];
  try {
    sheets = extension === "xlsx" ? readXlsx(bytes) : [{ name: file.name, rows: readCsv(bytes) }];
  } catch {
    throw new SpreadsheetError("fileUnreadable");
  }
  const filled = sheets.filter((sheet) => sheet.rows.some((row) => row.some(Boolean)));
  if (!filled.length) throw new SpreadsheetError("fileEmpty");
  return filled;
}
