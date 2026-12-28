import type { BandStat } from "@gigs/shared/types/gig";
import type { VenueStat } from "./api";
import type { Messages } from "./messages";
import { SITE_NAME } from "./site";

export type StoryStats = {
  totalGigs: number;
  topBands: BandStat[];
  topVenue?: VenueStat;
  /** By default, the one of all the gigs. */
  title?: string;
  /** Address of the profile, only when other users can open it. */
  profileAddress?: string;
};

export const STORY_NAME = "showmory-story.png";
/** Size of a story on Instagram, TikTok, Snapchat and WhatsApp. */
const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 84;
// These apps put their own buttons over the top and the bottom of a story.
const SAFE_TOP = 250;
const SAFE_BOTTOM = 1570;

/** The ticket, as wide as the image without its margins. */
const TICKET_WIDTH = WIDTH - MARGIN * 2;
const PADDING = 56;
const INNER = TICKET_WIDTH - PADDING * 2;
const NOTCH = 26;

/** How much a text can shrink to fit. */
const SMALLEST = 0.6;

const TOP_BANDS = 5;
const BAND_ROW = 82;

/** Same letters as the utilities `type-title`, `type-poster` and `type-print` of globals.css. */
const LETTERS = { title: "850 expanded", poster: "850 extra-condensed", print: "500" } as const;
type Letters = keyof typeof LETTERS;
type Style = { ink: string; ground: string; ticket: string; fonts: Record<Letters, string> };
type Text = { size: number; letters: Letters; align?: CanvasTextAlign; maxWidth?: number };

/** Draws the image on the device: nothing is sent, and it works even when the profile is private. */
export async function storyImage(stats: StoryStats, t: Messages): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  const style = pageStyle();
  // A canvas does not wait for the fonts. Without them, the image is still drawn.
  await Promise.allSettled((Object.keys(LETTERS) as Letters[]).map((letters) => document.fonts.load(fontOf(style, letters, 40))));
  drawStory(context, stats, t, style);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The image could not be created.")), "image/png"));
}

/** Colours and fonts of the theme on screen. */
function pageStyle(): Style {
  const root = getComputedStyle(document.documentElement);
  const sans = getComputedStyle(document.body).fontFamily || "sans-serif";
  return {
    ink: root.getPropertyValue("--ink"), ground: root.getPropertyValue("--pink"), ticket: root.getPropertyValue("--yellow"),
    fonts: { title: sans, poster: sans, print: `${root.getPropertyValue("--font-sometype") || "monospace"}, monospace` },
  };
}

const fontOf = (style: Style, letters: Letters, size: number) => `${LETTERS[letters]} ${size}px ${style.fonts[letters]}`;

function drawStory(context: CanvasRenderingContext2D, { totalGigs, topBands, topVenue, profileAddress, title }: StoryStats, t: Messages, style: Style) {
  const text = (value: string, x: number, y: number, { size, letters, align = "left", maxWidth = INNER }: Text) => {
    context.font = fontOf(style, letters, size);
    // A long name is first written smaller, then cut.
    context.font = fontOf(style, letters, size * Math.min(1, Math.max(SMALLEST, maxWidth / context.measureText(value).width)));
    context.textAlign = align;
    context.fillText(fitted(context, value, maxWidth), x, y);
  };
  const bands = topBands.slice(0, TOP_BANDS);

  context.fillStyle = style.ground;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = style.ink;
  text(SITE_NAME.toLowerCase(), MARGIN, SAFE_TOP + 40, { size: 60, letters: "title" });
  text(title ?? t.storyTitle, MARGIN, SAFE_TOP + 150, { size: 68, letters: "title", maxWidth: TICKET_WIDTH });

  const numberHeight = 400;
  const height = numberHeight + (bands.length ? 100 + bands.length * BAND_ROW : 0) + (topVenue ? 190 : 0) + PADDING;
  const top = SAFE_TOP + 215;
  // The ticket is slightly turned around its center.
  context.save();
  context.translate(WIDTH / 2, top + height / 2);
  context.rotate(-0.028);
  context.translate(-TICKET_WIDTH / 2, -height / 2);
  drawTicket(context, height, numberHeight, style);

  context.fillStyle = style.ink;
  text(String(totalGigs), PADDING - 10, 262, { size: 270, letters: "title" });
  text(totalGigs === 1 ? t.storyGig : t.storyGigs, PADDING, 345, { size: 54, letters: "title" });
  let y = numberHeight;
  if (bands.length) {
    text(t.storyBands, PADDING, y + 68, { size: 32, letters: "print" });
    y += 100;
    bands.forEach(({ band, count }, index) => {
      const baseline = y + index * BAND_ROW + 58;
      text(band.toUpperCase(), PADDING, baseline, { size: 74, letters: "poster", maxWidth: INNER - 130 });
      text(String(count), TICKET_WIDTH - PADDING, baseline, { size: 46, letters: "title", align: "right" });
    });
    y += bands.length * BAND_ROW;
  }
  if (topVenue) {
    text(t.storyVenue, PADDING, y + 68, { size: 32, letters: "print" });
    text(topVenue.venue.toUpperCase(), PADDING, y + 148, { size: 74, letters: "poster", maxWidth: INNER - 130 });
    text(String(topVenue.count), TICKET_WIDTH - PADDING, y + 148, { size: 46, letters: "title", align: "right" });
    text(topVenue.city, PADDING, y + 194, { size: 32, letters: "print" });
  }
  context.restore();

  if (profileAddress) text(profileAddress, WIDTH / 2, Math.max(SAFE_BOTTOM - 10, top + height + 90), { size: 38, letters: "print", align: "center", maxWidth: TICKET_WIDTH });
}

/** Sheet of the ticket, with a notch at both ends of the dashes. */
function drawTicket(context: CanvasRenderingContext2D, height: number, dashes: number, { ticket, ink }: Style) {
  context.fillStyle = ticket;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(TICKET_WIDTH, 0);
  context.arc(TICKET_WIDTH, dashes, NOTCH, -Math.PI / 2, Math.PI / 2, true);
  context.lineTo(TICKET_WIDTH, height);
  context.lineTo(0, height);
  context.arc(0, dashes, NOTCH, Math.PI / 2, -Math.PI / 2, true);
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 5;
  context.setLineDash([16, 14]);
  context.beginPath();
  context.moveTo(NOTCH + 14, dashes);
  context.lineTo(TICKET_WIDTH - NOTCH - 14, dashes);
  context.stroke();
}

/** Cuts a text that is too wide, without cutting an accented letter or an emoji in half. */
function fitted(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (context.measureText(value).width <= maxWidth) return value;
  const letters = [...value];
  while (letters.length && context.measureText(`${letters.join("")}…`).width > maxWidth) letters.pop();
  return `${letters.join("").trimEnd()}…`;
}
