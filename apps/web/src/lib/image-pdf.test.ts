import { unzlibSync } from "fflate";
import { expect, it } from "vitest";
import { imagePdf } from "./image-pdf";

/** Canvas of one colour, taller than the rows that are read at once. */
const canvas = (width: number, height: number) => ({
  width, height, getContext: () => ({ getImageData: (_x: number, _y: number, columns: number, rows: number) => ({ data: new Uint8ClampedArray(columns * rows * 4).map((_, index) => [10, 20, 30, 255][index % 4]) }) }),
}) as unknown as HTMLCanvasElement;

it("writes one page of the paper size, with every pixel of the image", async () => {
  const pdf = await imagePdf(canvas(3, 300), { widthMm: 420, heightMm: 594, title: "Année (2026)" });
  const bytes = new Uint8Array(await pdf.arrayBuffer());
  const text = new TextDecoder("latin1").decode(bytes);
  expect(text.startsWith("%PDF-1.4\n")).toBe(true);
  expect(text).toContain("/MediaBox [0 0 1190.55 1683.78]");

  // Each address of the table is the one of its object.
  const table = Number(/startxref\n(\d+)/.exec(text)?.[1]);
  const offsets = [...text.slice(table).matchAll(/(\d{10}) 00000 n/g)].map((match) => Number(match[1]));
  expect(offsets).toHaveLength(6);
  offsets.forEach((offset, index) => expect(text.slice(offset).startsWith(`${index + 1} 0 obj`)).toBe(true));

  const image = text.indexOf("/Subtype /Image");
  const start = text.indexOf("stream\n", image) + "stream\n".length;
  const length = Number(/\/Length (\d+)/.exec(text.slice(image))?.[1]);
  const pixels = unzlibSync(bytes.slice(start, start + length));
  expect(pixels).toHaveLength(3 * 300 * 3);
  expect([...pixels.slice(-3)]).toEqual([10, 20, 30]);
});
