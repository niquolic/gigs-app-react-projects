import { zlibSync, Zlib } from "fflate";

const POINTS_PER_MM = 72 / 25.4;
/** Rows read at once: the whole image would take too much memory on a phone. */
const ROWS = 128;

/** PDF of one page, filled by the image. The image is kept as it is: nothing is lost, unlike in a JPEG. */
export async function imagePdf(canvas: HTMLCanvasElement, { widthMm, heightMm, title }: { widthMm: number; heightMm: number; title: string }): Promise<Blob> {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  const { width, height } = canvas;
  const size = [widthMm, heightMm].map((side) => (side * POINTS_PER_MM).toFixed(2));

  const pixels: Uint8Array<ArrayBuffer>[] = [];
  const zlib = new Zlib({ level: 6 }, (chunk) => { pixels.push(new Uint8Array(chunk)); });
  for (let top = 0; top < height; top += ROWS) {
    const rows = Math.min(ROWS, height - top);
    zlib.push(withoutAlpha(context.getImageData(0, top, width, rows).data), top + rows >= height);
    // The page stays alive meanwhile.
    await new Promise((resolve) => setTimeout(resolve));
  }

  const page = zlibSync(encode(`q ${size[0]} 0 0 ${size[1]} 0 0 cm /Image Do Q`));
  return pdfFile([
    { dictionary: "/Type /Catalog /Pages 2 0 R" },
    { dictionary: "/Type /Pages /Kids [3 0 R] /Count 1" },
    { dictionary: `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${size[0]} ${size[1]}] /Resources << /XObject << /Image 4 0 R >> >> /Contents 5 0 R` },
    { dictionary: `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode`, stream: pixels },
    { dictionary: "/Filter /FlateDecode", stream: [page] },
    { dictionary: `/Title <${utf16(title)}>` },
  ]);
}

type PdfObject = { dictionary: string; stream?: Uint8Array<ArrayBufferLike>[] };

/** The first object is the catalog, and the last one the information about the document. */
function pdfFile(objects: PdfObject[]) {
  const parts: Uint8Array[] = [];
  let length = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encode(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };
  add("%PDF-1.4\n");
  // Tells the programs that move files that this one is not a text.
  add(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  const offsets = objects.map(({ dictionary, stream }, index) => {
    const offset = length;
    const size = stream?.reduce((total, chunk) => total + chunk.length, 0);
    add(`${index + 1} 0 obj\n<< ${dictionary}${stream ? ` /Length ${size}` : ""} >>\n`);
    if (stream) { add("stream\n"); stream.forEach(add); add("\nendstream\n"); }
    add("endobj\n");
    return offset;
  });
  const table = length;
  add(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}`);
  add(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${objects.length} 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

/** A PDF has no alpha beside the colours. */
function withoutAlpha(rgba: Uint8ClampedArray) {
  const rgb = new Uint8Array(rgba.length / 4 * 3);
  for (let from = 0, to = 0; from < rgba.length; from += 4) {
    rgb[to++] = rgba[from]; rgb[to++] = rgba[from + 1]; rgb[to++] = rgba[from + 2];
  }
  return rgb;
}

const encode = (text: string) => new TextEncoder().encode(text);
/** Text that can hold accents, in hexadecimal: no character of it can end the text too early. */
const utf16 = (text: string) => `FEFF${Array.from({ length: text.length }, (_, index) => text.charCodeAt(index).toString(16).padStart(4, "0")).join("")}`;
