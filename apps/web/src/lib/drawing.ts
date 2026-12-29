import type { Theme } from "./theme";

/** Colours of a theme: the names of globals.css. */
const COLORS = ["ink", "page", "page-fg", "pink", "yellow", "sky", "red", "mint", "lavender"] as const;
type Color = (typeof COLORS)[number];
export type Palette = Record<Color, string>;

/** Same letters as the utilities `type-title`, `type-poster` and `type-print` of globals.css. */
const LETTERS = { title: "850 expanded", poster: "850 extra-condensed", print: "500" } as const;
type Letters = keyof typeof LETTERS;
type TextStyle = { size: number; letters: Letters; align?: CanvasTextAlign; maxWidth: number };
type TicketShape = { x: number; y: number; width: number; height: number; color: string; /** Distance of the dashes from the top, or from the left. */ tear: number; /** Side of the stub: "top" by default. */ stub?: "top" | "left"; notch: number; line: number };

/** How much a text can shrink to fit. */
const SMALLEST = 0.6;

export type Drawing = ReturnType<typeof pen> & { canvas: HTMLCanvasElement; palette: Palette };

/**
 * Canvas to draw an image on the device, in the colours of a theme: nothing is sent. Positions are given in the units
 * of `width` and `height`, whatever the scale of the image.
 */
export async function newDrawing(width: number, height: number, theme: Theme, scale = 1): Promise<Drawing> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  context.scale(scale, scale);
  const fonts = pageFonts();
  // A canvas does not wait for the fonts. Without them, the image is still drawn.
  await Promise.allSettled((Object.keys(LETTERS) as Letters[]).map((letters) => document.fonts.load(`${LETTERS[letters]} 40px ${fonts[letters]}`)));
  return { canvas, palette: paletteOf(theme), ...pen(context, fonts) };
}

export function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The image could not be created.")), "image/png"));
}

/** Read from the stylesheet, so that the colours are written once. */
function paletteOf(theme: Theme) {
  const sample = document.createElement("span");
  sample.dataset.theme = theme;
  sample.hidden = true;
  document.body.append(sample);
  const style = getComputedStyle(sample);
  const palette = Object.fromEntries(COLORS.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])) as Palette;
  sample.remove();
  return palette;
}

function pageFonts(): Record<Letters, string> {
  const sans = getComputedStyle(document.body).fontFamily || "sans-serif";
  return { title: sans, poster: sans, print: `${getComputedStyle(document.documentElement).getPropertyValue("--font-sometype") || "monospace"}, monospace` };
}

function pen(context: CanvasRenderingContext2D, fonts: Record<Letters, string>) {
  const setFont = (letters: Letters, size: number) => { context.font = `${LETTERS[letters]} ${size}px ${fonts[letters]}`; };

  /** Width of a text in the given size. */
  function measure(value: string, letters: Letters, size: number) {
    setFont(letters, size);
    return context.measureText(value).width;
  }

  /** One line. A long text is first written smaller, then cut. */
  function write(value: string, x: number, y: number, { size, letters, align = "left", maxWidth }: TextStyle) {
    const natural = measure(value, letters, size);
    // A little less than the room: at the exact width, a rounding would cut the text.
    const fit = natural <= maxWidth ? 1 : Math.max(SMALLEST, 0.99 * maxWidth / natural);
    setFont(letters, size * fit);
    context.textAlign = align;
    context.fillText(fitted(context, value, maxWidth), x, y);
  }

  function fill(color: string, x: number, y: number, width: number, height: number) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }

  /** Sheet with a notch at both ends of the dashes. The texts written next are in `ink`. */
  function ticket({ x, y, width, height, color, tear, stub = "top", notch, line }: TicketShape, ink: string) {
    context.save();
    context.translate(x, y);
    // A stub on the left is the same ticket with its two directions exchanged.
    if (stub === "left") context.transform(0, 1, 1, 0, 0, 0);
    const [across, along] = stub === "left" ? [height, width] : [width, height];
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(across, 0);
    context.arc(across, tear, notch, -Math.PI / 2, Math.PI / 2, true);
    context.lineTo(across, along);
    context.lineTo(0, along);
    context.arc(0, tear, notch, Math.PI / 2, -Math.PI / 2, true);
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = line;
    context.setLineDash([line * 3.2, line * 2.8]);
    context.beginPath();
    context.moveTo(notch + line * 2.8, tear);
    context.lineTo(across - notch - line * 2.8, tear);
    context.stroke();
    context.restore();
    context.fillStyle = ink;
  }

  /** Draws around the origin, turned around the middle of a box. */
  function tilted(x: number, y: number, width: number, height: number, angle: number, draw: () => void) {
    context.save();
    context.translate(x + width / 2, y + height / 2);
    context.rotate(angle);
    context.translate(-width / 2, -height / 2);
    draw();
    context.restore();
  }

  return { measure, write, fill, ticket, tilted, setColor: (color: string) => { context.fillStyle = color; } };
}

/** Cuts a text that is too wide, without cutting an accented letter or an emoji in half. */
function fitted(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (context.measureText(value).width <= maxWidth) return value;
  const letters = [...value];
  while (letters.length && context.measureText(`${letters.join("")}…`).width > maxWidth) letters.pop();
  return `${letters.join("").trimEnd()}…`;
}

/** A long name goes on two lines of about the same length, rather than in small letters. */
export function nameLines(name: string, maxWidth: number, size: number, measure: Drawing["measure"]) {
  const words = name.split(" ");
  if (words.length === 1 || measure(name, "poster", size) <= maxWidth * 1.15) return [name];
  const cuts = words.slice(1).map((_, index) => [words.slice(0, index + 1).join(" "), words.slice(index + 1).join(" ")]);
  const longest = (lines: string[]) => Math.max(...lines.map((line) => measure(line, "poster", size)));
  return cuts.reduce((best, lines) => (longest(lines) < longest(best) ? lines : best));
}
