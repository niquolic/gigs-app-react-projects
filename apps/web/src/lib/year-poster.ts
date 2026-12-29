import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { PublicGig } from "./api";
import { nameLines, newDrawing, toPng, type Drawing } from "./drawing";
import { formatGigDate, formatPlace } from "./format";
import { imagePdf } from "./image-pdf";
import type { Messages } from "./messages";
import { SITE_NAME } from "./site";
import type { Theme } from "./theme";
import { toneOf } from "./tones";

export type Poster = { year: number; gigs: PublicGig[]; theme: Theme; language: AppLanguage; labels: Messages };

/** A2 paper, in millimetres. The same proportions as A3 and A1. */
const PAPER = { widthMm: 420, heightMm: 594 };
/** The drawing has five units in a millimetre. */
const WIDTH = PAPER.widthMm * 5;
const HEIGHT = PAPER.heightMm * 5;
/** About 200 dots per inch on A2. Safari refuses to draw more than 16.7 million pixels. */
const PRINT_SCALE = 1.6;
export const POSTER_PREVIEW = { width: 735, height: 1040 };

const MARGIN = 110;
const HEADER = 640;
const FOOTER = 130;
/** Room for the tickets. */
const GRID = { x: MARGIN, y: HEADER + 80, width: WIDTH - MARGIN * 2, height: HEIGHT - HEADER - 80 - FOOTER };

export const posterName = (year: number) => `${SITE_NAME.toLowerCase()}-${year}.pdf`;

export const posterPreview = async (poster: Poster) => toPng((await drawPoster(poster, POSTER_PREVIEW.width / WIDTH)).canvas);

/** The poster is drawn and written on the device: nothing is sent. */
export async function posterPdf(poster: Poster) {
  return imagePdf((await drawPoster(poster, PRINT_SCALE)).canvas, { ...PAPER, title: `${poster.labels.recapStory} ${poster.year}` });
}

async function drawPoster({ year, gigs, theme, language, labels: t }: Poster, scale: number) {
  const drawing = await newDrawing(WIDTH, HEIGHT, theme, scale);
  const { palette, fill, setColor, write } = drawing;
  fill(palette.page, 0, 0, WIDTH, HEIGHT);
  fill(palette.pink, 0, 0, WIDTH, HEADER);
  setColor(palette.ink);
  write(t.recapStory, MARGIN, 190, { size: 92, letters: "title", maxWidth: GRID.width });
  write(String(year), MARGIN - 14, 520, { size: 400, letters: "title", maxWidth: GRID.width * 0.62 });
  const count = (names: (string | null | undefined)[]) => new Set(names.filter(Boolean)).size;
  const bands = count(gigs.flatMap((gig) => gig.bands));
  const cities = count(gigs.map((gig) => gig.city));
  const lines = [
    `${gigs.length} ${gigs.length === 1 ? t.gigCountOne : t.gigCount}`,
    `${bands} ${bands === 1 ? t.artistCountOne : t.artistCount}`,
    ...(cities ? [`${cities} ${cities === 1 ? t.cityCountOne : t.cityCount}`] : []),
  ];
  lines.forEach((line, index) => write(line, WIDTH - MARGIN, 520 - (lines.length - 1 - index) * 92, { size: 66, letters: "title", align: "right", maxWidth: GRID.width * 0.36 }));

  const { columns, width, height, gap } = posterGrid(gigs.length);
  const rows = Math.ceil(gigs.length / columns);
  // A few tickets stand in the middle of their room rather than under the title.
  const top = GRID.y + (GRID.height - rows * height - (rows - 1) * gap) / 2;
  gigs.forEach((gig, index) => drawGig(drawing, gig, {
    x: GRID.x + (index % columns) * (width + gap), y: top + Math.floor(index / columns) * (height + gap), width, height,
  }, language, t));

  setColor(palette["page-fg"]);
  write(SITE_NAME.toLowerCase(), WIDTH - MARGIN, HEIGHT - 58, { size: 44, letters: "title", align: "right", maxWidth: GRID.width });
  return drawing;
}

/** Columns that give the largest tickets, whatever their number. */
export function posterGrid(count: number) {
  const options = Array.from({ length: 12 }, (_, index) => {
    const columns = index + 1;
    const rows = Math.ceil(count / columns);
    const gap = Math.max(8, 36 - columns * 4);
    const width = (GRID.width - gap * (columns - 1)) / columns;
    const height = Math.min((GRID.height - gap * (rows - 1)) / rows, width / 2.1);
    return { columns, width, height, gap };
  });
  // A ticket needs about three times its height to write a name.
  const room = ({ width, height }: { width: number; height: number }) => Math.min(height, width / 3);
  return options.reduce((best, option) => (room(option) > room(best) ? option : best));
}

type Box = { x: number; y: number; width: number; height: number };

/** The ticket of a list of the site. Neither the price nor the review is on it. */
function drawGig({ palette, ticket, tilted, write, measure }: Drawing, gig: PublicGig, { x, y, width, height }: Box, language: AppLanguage, t: Messages) {
  const [headliner = "", ...others] = gig.bands;
  const unit = Math.min(height, width / 2.6);
  const stub = unit * 0.72;
  const left = stub + unit * 0.16;
  const inner = width - left - unit * 0.14;
  tilted(x, y, width, height, 0, () => {
    ticket({ x: 0, y: 0, width, height, color: palette[toneOf(headliner) as keyof typeof palette], tear: stub, stub: "left", notch: unit * 0.08, line: Math.max(1.5, unit * 0.014) }, palette.ink);
    const middle = height / 2;
    write(formatGigDate(gig.date, language, { day: "numeric" }), stub / 2, middle + unit * 0.1, { size: unit * 0.44, letters: "poster", align: "center", maxWidth: stub * 0.8 });
    write(formatGigDate(gig.date, language, { month: "short" }), stub / 2, middle + unit * 0.27, { size: unit * 0.13, letters: "print", align: "center", maxWidth: stub * 0.8 });

    const lines = nameLines((headliner || t.untitledGig).toUpperCase(), inner, unit * 0.36, measure);
    const size = unit * (lines.length > 1 ? 0.27 : 0.36);
    const details = [...(others.length ? [`${t.with} ${others.join(", ")}`] : []), formatPlace(gig)].filter(Boolean);
    const detail = unit * 0.115;
    let baseline = middle - (lines.length * size * 0.94 + details.length * detail * 1.3) / 2;
    for (const line of lines) {
      baseline += size * 0.94;
      write(line, left, baseline - size * 0.1, { size, letters: "poster", maxWidth: inner });
    }
    for (const line of details) {
      baseline += detail * 1.3;
      write(line, left, baseline, { size: detail, letters: "print", maxWidth: inner });
    }
  });
}
