const DELIMITERS = [";", ",", "\t"];

/** Excel often saves CSV files in Windows-1252: used when the bytes are not valid UTF-8. */
function decode(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { return new TextDecoder("windows-1252").decode(bytes); }
}

/** Quoted values may hold delimiters, line breaks and doubled quotes. */
function parse(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  const endValue = () => { row.push(value.trim()); value = ""; };
  const endRow = () => { endValue(); rows.push(row); row = []; };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') { value += '"'; i += 1; }
      else quoted = false;
    } else if (char === '"' && !value.trim()) { quoted = true; value = ""; }
    else if (char === delimiter) endValue();
    else if (char === "\n") endRow();
    else if (char !== "\r") value += char;
  }
  if (value || row.length) endRow();
  return rows;
}

/** The right delimiter is the one that gives the same number of columns, more than one, to most rows. */
function score(rows: string[][]) {
  const widths = new Map<number, number>();
  for (const { length } of rows) if (length > 1) widths.set(length, (widths.get(length) ?? 0) + 1);
  return Math.max(0, ...widths.values());
}

export function readCsv(bytes: Uint8Array): string[][] {
  const text = decode(bytes).replace(/^\uFEFF/, "");
  const sample = text.slice(0, 20_000);
  const [best] = DELIMITERS.map((delimiter) => ({ delimiter, score: score(parse(sample, delimiter)) })).sort((a, b) => b.score - a.score);
  return parse(text, best.delimiter);
}
