import type { BandStat } from "@gigs/shared/types/gig";
import type { VenueStat } from "./api";
import type { Messages } from "./messages";
import { BEAMS, BEAM_OPACITY, CROWD, CROWD_COLOR, raisedArms, SCENE } from "./stage-scene";

export type StoryStats = {
  totalGigs: number;
  topBands: BandStat[];
  topVenue?: VenueStat;
  /** Address of the profile, only when other users can open it. */
  profileAddress?: string;
};

export const STORY_NAME = "gigs-story.png";
/** Size of a story on Instagram, TikTok, Snapchat and WhatsApp. */
const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 96;
const INNER = WIDTH - MARGIN * 2;
// These apps put their own buttons over the top and the bottom of a story.
const SAFE_TOP = 250;
const SAFE_BOTTOM = 1570;

/** How much a text can shrink to fit. */
const SMALLEST = 0.7;

const TOP_BANDS = 5;
const BAND_ROW = 76;

const WHITE = "#ffffff";
const SOFT = "#a9b4cc";
const INDIGO = "#a5b4fc";
const GOLD = "#fde68a";

type Text = { size: number; weight?: number; color?: string; align?: CanvasTextAlign; maxWidth?: number };

/** Draws the image on the device: nothing is sent, and it works even when the profile is private. */
export async function storyImage(stats: StoryStats, t: Messages): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  drawScene(context);
  drawStats(context, stats, t, getComputedStyle(document.body).fontFamily || "sans-serif");
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The image could not be created.")), "image/png"));
}

function drawScene(context: CanvasRenderingContext2D) {
  const background = context.createLinearGradient(0, 0, WIDTH, HEIGHT);
  background.addColorStop(0, "#2b2263");
  background.addColorStop(0.5, "#171a3a");
  background.addColorStop(1, "#0d1423");
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // The beams are stretched over the image, the crowd keeps its proportions at the bottom.
  const beamHeight = HEIGHT * 0.8;
  for (const { points, color } of BEAMS) {
    const light = context.createLinearGradient(0, 0, 0, beamHeight);
    light.addColorStop(0, color);
    light.addColorStop(1, `${color}00`);
    context.globalAlpha = BEAM_OPACITY * 0.8;
    context.fillStyle = light;
    context.beginPath();
    for (const [x, y] of points) context.lineTo(x / SCENE.width * WIDTH, y / SCENE.height * beamHeight);
    context.fill();
  }
  context.globalAlpha = 1;

  const scale = 2.4;
  context.save();
  context.translate((WIDTH - SCENE.width * scale) / 2, HEIGHT - SCENE.height * scale);
  context.scale(scale, scale);
  context.fillStyle = context.strokeStyle = CROWD_COLOR;
  context.lineWidth = 6;
  context.lineCap = "round";
  for (const { x, y, armsUp } of CROWD) {
    context.beginPath();
    context.arc(x, y, 11, 0, Math.PI * 2);
    context.ellipse(x, y + 26, 20, 19, 0, 0, Math.PI * 2);
    context.fill();
    if (armsUp) context.stroke(new Path2D(raisedArms(x, y)));
  }
  context.restore();
}

function drawStats(context: CanvasRenderingContext2D, { totalGigs, topBands, topVenue, profileAddress }: StoryStats, t: Messages, font: string) {
  const text = (value: string, x: number, y: number, { size, weight = 700, color = WHITE, align = "left", maxWidth = INNER }: Text) => {
    const setSize = (pixels: number) => { context.font = `${weight} ${pixels}px ${font}`; };
    setSize(size);
    // A long name is first written smaller, then cut.
    setSize(size * Math.min(1, Math.max(SMALLEST, maxWidth / context.measureText(value).width)));
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(fitted(context, value, maxWidth), x, y);
  };
  const bands = topBands.slice(0, TOP_BANDS);
  const countOf = (count: number) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`;

  text("♫ gigs", MARGIN, SAFE_TOP + 40, { size: 52, weight: 800 });

  // The block is centered between the logo and the bottom, however many artists there are.
  const height = 400 + (bands.length ? 110 + bands.length * BAND_ROW : 0) + (topVenue ? 190 : 0);
  const bottom = profileAddress ? SAFE_BOTTOM - 90 : SAFE_BOTTOM;
  let y = SAFE_TOP + 80 + Math.max(0, (bottom - SAFE_TOP - 80 - height) / 2);

  text(t.storyTitle, MARGIN, y + 56, { size: 60, weight: 800, color: INDIGO });
  text(String(totalGigs), MARGIN - 8, y + 290, { size: 280, weight: 900 });
  text(totalGigs === 1 ? t.storyGig : t.storyGigs, MARGIN, y + 365, { size: 56 });
  y += 400;

  if (bands.length) {
    text(t.storyBands, MARGIN, y + 70, { size: 40, color: SOFT });
    y += 110;
    bands.forEach(({ band, count }, index) => {
      const baseline = y + index * BAND_ROW + 44;
      text(String(index + 1), MARGIN, baseline, { size: 44, weight: 800, color: GOLD });
      text(band, MARGIN + 70, baseline, { size: 52, maxWidth: INNER - 200 });
      text(String(count), WIDTH - MARGIN, baseline, { size: 52, weight: 800, color: INDIGO, align: "right" });
    });
    y += bands.length * BAND_ROW;
  }
  if (topVenue) {
    text(t.storyVenue, MARGIN, y + 70, { size: 40, color: SOFT });
    text(topVenue.venue, MARGIN, y + 138, { size: 56 });
    text(`${topVenue.city} · ${countOf(topVenue.count)}`, MARGIN, y + 188, { size: 38, weight: 500, color: SOFT });
  }
  if (profileAddress) text(profileAddress, WIDTH / 2, SAFE_BOTTOM - 10, { size: 40, color: GOLD, align: "center" });
}

/** Cuts a text that is too wide, without cutting an accented letter or an emoji in half. */
function fitted(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (context.measureText(value).width <= maxWidth) return value;
  const letters = [...value];
  while (letters.length && context.measureText(`${letters.join("")}…`).width > maxWidth) letters.pop();
  return `${letters.join("").trimEnd()}…`;
}
