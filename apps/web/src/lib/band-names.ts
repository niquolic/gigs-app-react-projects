import { normalize } from "./text";

/** Written with spaces, so that "AC/DC" stays one name. */
const CLEAR_SEPARATOR = /\s\+\s|\s\/\s|[;\n|]/;
/** A name between quotes, up to the next separator: the quotes of `"Weird Al" Yankovic` belong to the name. */
const QUOTED = /(?<=^|\s[+/]\s|[;\n|,])\s*"((?:[^"]|"")+)"\s*(?=$|\s[+/]\s|[;\n|,])/g;

/** Famous names that hold a comma. The other ones are found in the gigs of the user, or written between quotes. */
const FAMOUS = [
  "Tyler, The Creator", "Earth, Wind & Fire", "Emerson, Lake & Palmer", "Crosby, Stills & Nash", "Crosby, Stills, Nash & Young",
  "Blood, Sweat & Tears", "Peter, Paul and Mary", "Peter, Paul & Mary", "10,000 Maniacs", "Harry Connick, Jr.",
];

const clean = (name: string) => name.replace(/\s+/g, " ").trim();
const commaKey = (name: string) => normalize(name).replace(/\s*,\s*/g, ",");

export type SplitBands = {
  bands: string[];
  /** The column uses the comma and another separator: this cell can be read in two ways. */
  ambiguous: boolean;
};

/**
 * Splits the cells of a column of artists. In each cell " + " wins; otherwise the comma separates.
 * A name that holds a comma stays whole when it is known or between quotes.
 */
export function bandSplitter(cells: string[], knownNames: string[] = []): (cell: string) => SplitBands {
  const hasClearSeparator = cells.some((cell) => CLEAR_SEPARATOR.test(cell));
  const known = new Set([...FAMOUS, ...knownNames].filter((name) => name.includes(",")).map(commaKey));

  /** Cuts at the commas, then puts the known names back together, the longest first. */
  function splitCommas(text: string) {
    const pieces = text.split(",");
    const names: string[] = [];
    let start = 0;
    while (start < pieces.length) {
      let end = pieces.length;
      while (end > start + 1 && !known.has(commaKey(pieces.slice(start, end).join(",")))) end--;
      names.push(pieces.slice(start, end).join(","));
      start = end;
    }
    return names;
  }

  return (cell) => {
    const quoted: string[] = [];
    // A quoted name is replaced by a mark that holds no separator while the rest is cut.
    const text = cell.replace(/\u0000/g, "").replace(QUOTED, (_, name: string) => `\u0000${quoted.push(name.replaceAll('""', '"')) - 1}\u0000`);
    const byComma = !CLEAR_SEPARATOR.test(text);
    const names = byComma ? splitCommas(text) : text.split(CLEAR_SEPARATOR);
    const unsure = byComma ? names.length > 1 : names.some((name) => name.includes(",") && !known.has(commaKey(name)));
    return {
      bands: names.map((name) => clean(name.replace(/\u0000(\d+)\u0000/g, (_, index: string) => quoted[Number(index)]))).filter(Boolean),
      ambiguous: hasClearSeparator && unsure,
    };
  };
}

/** Text that `bandSplitter` reads back as the same names. */
export const joinBands = (bands: string[], separator: " + " | ", ") =>
  bands.map((band) => (band.includes(",") || CLEAR_SEPARATOR.test(band) ? `"${band.replaceAll('"', '""')}"` : band)).join(separator);
