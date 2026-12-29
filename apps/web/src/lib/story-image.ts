import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Story } from "./api";
import { monthColumns } from "./calendar-columns";
import { nameLines, newDrawing, toPng, type Drawing } from "./drawing";
import type { Messages } from "./messages";
import { SITE_NAME } from "./site";
import { isFreeTheme, type Theme } from "./theme";
import { TICKET_TONES } from "./tones";

/** The other figures are only known with the subscription. */
export type StoryStats = Pick<Story, "totalGigs" | "topBands" | "topVenue"> & Partial<Story>;

export const STORY_MODELS = ["ticket", "stack", "lineup", "figures"] as const;
export type StoryModel = (typeof STORY_MODELS)[number];
export type StoryDesign = { model: StoryModel; theme: Theme };

/** The first model, in the colours that everyone has. */
export const isFreeModel = (model: StoryModel) => model === "ticket";
export const isFreeDesign = ({ model, theme }: StoryDesign) => isFreeModel(model) && isFreeTheme(theme);

export type StoryOptions = StoryDesign & {
  title: string;
  /** Address of the profile, only when other users can open it. */
  profileAddress?: string;
  language: AppLanguage;
  labels: Messages;
};

export const STORY_NAME = "showmory-story.png";
/** Size of a story on Instagram, TikTok, Snapchat and WhatsApp. */
export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;
const MARGIN = 84;
// These apps put their own buttons over the top and the bottom of a story.
const SAFE_TOP = 250;
const SAFE_BOTTOM = 1570;
/** Room for the model, between the title and the address of the profile. */
const TOP = SAFE_TOP + 215;
const BOTTOM = SAFE_BOTTOM - 80;

/** Width of the image without its margins. */
const WIDTH = STORY_WIDTH - MARGIN * 2;
const CENTER = STORY_WIDTH / 2;
const TOP_BANDS = 5;

type Model = {
  ground: "pink" | "page" | "red" | "mint";
  /** Returns the height where the drawing ends. */
  draw: (drawing: Drawing, stats: StoryStats, options: StoryOptions) => number;
};
const MODELS: Record<StoryModel, Model> = {
  ticket: { ground: "pink", draw: drawTicket },
  stack: { ground: "page", draw: drawStack },
  lineup: { ground: "red", draw: drawLineup },
  figures: { ground: "mint", draw: drawFigures },
};

/** Draws the image on the device: nothing is sent, and it works even when the profile is private. */
export async function storyImage(stats: StoryStats, options: StoryOptions): Promise<Blob> {
  const drawing = await newDrawing(STORY_WIDTH, STORY_HEIGHT, options.theme);
  const { palette, write, fill, setColor } = drawing;
  const { ground, draw } = MODELS[options.model];
  const text = ground === "page" ? palette["page-fg"] : palette.ink;

  fill(palette[ground], 0, 0, STORY_WIDTH, STORY_HEIGHT);
  setColor(text);
  write(SITE_NAME.toLowerCase(), MARGIN, SAFE_TOP + 40, { size: 60, letters: "title", maxWidth: WIDTH });
  write(options.title, MARGIN, SAFE_TOP + 150, { size: 68, letters: "title", maxWidth: WIDTH });
  const end = draw(drawing, stats, options);
  setColor(text);
  if (options.profileAddress) write(options.profileAddress, CENTER, Math.max(SAFE_BOTTOM - 10, end + 90), { size: 38, letters: "print", align: "center", maxWidth: WIDTH });
  return toPng(drawing.canvas);
}

const gigsLabel = (count: number, t: Messages) => count === 1 ? t.storyGig : t.storyGigs;

/** One large ticket: the number of gigs, the artists and the venue. */
function drawTicket({ palette, write, ticket, tilted }: Drawing, { totalGigs, topBands, topVenue }: StoryStats, { labels: t }: StoryOptions) {
  const padding = 56;
  const inner = WIDTH - padding * 2;
  const row = 82;
  const bands = topBands.slice(0, TOP_BANDS);
  const numberHeight = 400;
  const height = numberHeight + (bands.length ? 100 + bands.length * row : 0) + (topVenue ? 190 : 0) + padding;

  tilted(MARGIN, TOP, WIDTH, height, -0.028, () => {
    ticket({ x: 0, y: 0, width: WIDTH, height, color: palette.yellow, tear: numberHeight, notch: 26, line: 5 }, palette.ink);
    write(String(totalGigs), padding - 10, 262, { size: 270, letters: "title", maxWidth: inner });
    write(gigsLabel(totalGigs, t), padding, 345, { size: 54, letters: "title", maxWidth: inner });
    let y = numberHeight;
    if (bands.length) {
      write(t.storyBands, padding, y + 68, { size: 32, letters: "print", maxWidth: inner });
      y += 100;
      bands.forEach(({ band, count }, index) => {
        const baseline = y + index * row + 58;
        write(band.toUpperCase(), padding, baseline, { size: 74, letters: "poster", maxWidth: inner - 130 });
        write(String(count), WIDTH - padding, baseline, { size: 46, letters: "title", align: "right", maxWidth: 110 });
      });
      y += bands.length * row;
    }
    if (topVenue) {
      write(t.storyVenue, padding, y + 68, { size: 32, letters: "print", maxWidth: inner });
      write(topVenue.venue.toUpperCase(), padding, y + 148, { size: 74, letters: "poster", maxWidth: inner - 130 });
      write(String(topVenue.count), WIDTH - padding, y + 148, { size: 46, letters: "title", align: "right", maxWidth: 110 });
      write(topVenue.city ?? "", padding, y + 194, { size: 32, letters: "print", maxWidth: inner });
    }
  });
  return TOP + height;
}

/** A ticket for each artist, with the number of times on its stub. */
function drawStack({ palette, measure, write, setColor, ticket, tilted }: Drawing, { totalGigs, topBands }: StoryStats, { labels: t }: StoryOptions) {
  const bands = topBands.slice(0, TOP_BANDS);
  const number = String(totalGigs);
  setColor(palette["page-fg"]);
  write(number, MARGIN - 6, TOP + 130, { size: 180, letters: "title", maxWidth: WIDTH * 0.6 });
  const numberWidth = Math.min(measure(number, "title", 180), WIDTH * 0.6);
  write(gigsLabel(totalGigs, t), MARGIN + numberWidth + 28, TOP + 130, { size: 54, letters: "title", maxWidth: WIDTH - numberWidth - 28 });
  write(t.storyBands, MARGIN, TOP + 205, { size: 32, letters: "print", maxWidth: WIDTH });

  const top = TOP + 240;
  const gap = 20;
  const height = Math.min(230, (BOTTOM - top - gap * (bands.length - 1)) / Math.max(1, bands.length));
  const stub = 200;
  bands.forEach(({ band, count }, index) => tilted(MARGIN, top + index * (height + gap), WIDTH, height, index % 2 ? 0.008 : -0.008, () => {
    ticket({ x: 0, y: 0, width: WIDTH, height, color: palette[TICKET_TONES[index % TICKET_TONES.length]], tear: stub, stub: "left", notch: 20, line: 5 }, palette.ink);
    write(`×${count}`, stub / 2, height / 2 + 25, { size: 70, letters: "title", align: "center", maxWidth: stub - 40 });
    write(band.toUpperCase(), stub + 36, height / 2 + 36, { size: 104, letters: "poster", maxWidth: WIDTH - stub - 72 });
  }));
  return top + bands.length * (height + gap) - gap;
}

/** Poster of a festival: the most seen artist is the headliner. */
function drawLineup({ palette, measure, write, fill, setColor }: Drawing, { totalGigs, topBands, topVenue }: StoryStats, { labels: t }: StoryOptions) {
  const footer = 210;
  const room = BOTTOM - footer - TOP - 24;
  // As wide as the image, without shouting louder than the artist above.
  let loudest = Infinity;
  const lines = topBands.slice(0, TOP_BANDS).flatMap(({ band }, index) => {
    const wanted = [250, 190, 160, 135, 120][index];
    const names = index === 0 ? nameLines(band.toUpperCase(), WIDTH, wanted, measure) : [band.toUpperCase()];
    loudest = Math.min(wanted, loudest, ...names.map((name) => 100 * WIDTH / measure(name, "poster", 100)));
    return names.map((name) => ({ name, size: loudest }));
  });
  const lineHeight = 0.98;
  const wantedHeight = lines.reduce((total, { size }) => total + size * lineHeight, 0);
  const fit = Math.min(1, room / wantedHeight);
  const gap = Math.min(46, (room - wantedHeight * fit) / Math.max(1, lines.length));

  setColor(palette.ink);
  let y = TOP;
  for (const line of lines) {
    const size = line.size * fit;
    // The capitals of these letters are 0.7 times as high as their size.
    write(line.name, CENTER, y + size * 0.84, { size, letters: "poster", align: "center", maxWidth: WIDTH });
    y += size * lineHeight + gap;
  }
  const top = BOTTOM - footer;
  fill(palette.ink, 0, top, STORY_WIDTH, footer);
  setColor(palette.yellow);
  const place = topVenue && [topVenue.venue, topVenue.city].filter(Boolean).join(", ");
  write(`${totalGigs} ${gigsLabel(totalGigs, t)}`, CENTER, top + (place ? 105 : 130), { size: 78, letters: "title", align: "center", maxWidth: WIDTH });
  if (place) write(place, CENTER, top + 168, { size: 36, letters: "print", align: "center", maxWidth: WIDTH });
  return BOTTOM;
}

/** Every figure, and the gigs of each month. */
function drawFigures({ palette, write, fill, setColor, ticket }: Drawing, { totalGigs, bands = 0, venues = 0, cities = 0, countries = 0, months = [] }: StoryStats, { language, labels: t }: StoryOptions) {
  setColor(palette.ink);
  write(String(totalGigs), MARGIN - 12, TOP + 205, { size: 290, letters: "title", maxWidth: WIDTH });
  write(gigsLabel(totalGigs, t), MARGIN, TOP + 280, { size: 58, letters: "title", maxWidth: WIDTH });

  const gap = 20;
  const width = (WIDTH - gap) / 2;
  const height = 176;
  const top = TOP + 325;
  const cells = [{ label: t.bandsSeen, value: bands, tone: "yellow" }, { label: t.venuesSeen, value: venues, tone: "pink" }, { label: t.citiesSeen, value: cities, tone: "sky" }, { label: t.countriesSeen, value: countries, tone: "lavender" }] as const;
  cells.forEach(({ label, value, tone }, index) => {
    const x = MARGIN + (index % 2) * (width + gap);
    const y = top + Math.floor(index / 2) * (height + gap);
    ticket({ x, y, width, height, color: palette[tone], tear: width - 70, stub: "left", notch: 16, line: 4 }, palette.ink);
    write(String(value), x + 32, y + 98, { size: 92, letters: "title", maxWidth: width - 130 });
    write(label, x + 32, y + 146, { size: 32, letters: "print", maxWidth: width - 130 });
  });

  const base = BOTTOM - 50;
  const room = base - (top + 2 * height + gap) - 80;
  const highest = Math.max(1, ...months);
  const step = WIDTH / 12;
  setColor(palette.ink);
  write(t.perMonthChart, MARGIN, base - room - 24, { size: 32, letters: "print", maxWidth: WIDTH });
  monthColumns(months, language).forEach(({ count, tick }, index) => {
    // A month without a gig keeps a line, so that the year stays whole.
    const bar = Math.max(6, room * count / highest);
    fill(palette.ink, MARGIN + index * step + 5, base - bar, step - 10, bar);
    write(tick, MARGIN + (index + 0.5) * step, base + 42, { size: 32, letters: "print", align: "center", maxWidth: step });
  });
  return BOTTOM;
}
