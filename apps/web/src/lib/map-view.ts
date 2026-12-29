/** Geometry of the world map: where a city is, and which part of the world is on screen. */
export type Coordinates = { latitude: number; longitude: number };
export type Size = { width: number; height: number };
export type Point = { x: number; y: number };
/** The point at the centre of the screen, in the units of the map, and the pixels for one unit. */
export type View = Point & { scale: number };

/** Units for one degree of longitude: scripts/build-world-map.mjs writes the outlines with the same ones. */
const UNITS = 100;
/** The east of Russia goes a little over the edge. */
const WORLD = { left: 0, right: 371 * UNITS, top: 1300, bottom: 24_900 };
const MAX_SCALE = 0.5;
/** A single city is shown with the countries around it. */
const MAX_FIT_SCALE = 0.3;
/** Room for the largest dot and its name, in pixels. */
const MARGIN = 56;
/** Shown while there is no city. */
const EUROPE: Coordinates[] = [{ latitude: 60, longitude: -10 }, { latitude: 36, longitude: 28 }];

/** Around the most visited city, in degrees: about the size of Europe. */
const AREA = { latitude: 15, longitude: 25 };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Mercator projection: the shape of a country stays right when it is seen from close. */
export function project({ latitude, longitude }: Coordinates): Point {
  const angle = (clamp(latitude, -85, 85) * Math.PI) / 180;
  return { x: (longitude + 180) * UNITS, y: (180 - (Math.log(Math.tan(Math.PI / 4 + angle / 2)) * 180) / Math.PI) * UNITS };
}

const wholeWorld = ({ width, height }: Size) => Math.min(width / (WORLD.right - WORLD.left), height / (WORLD.bottom - WORLD.top));

/** The closest view that can be shown. */
export const limitView = ({ x, y, scale }: View, size: Size): View => ({
  x: clamp(x, WORLD.left, WORLD.right), y: clamp(y, WORLD.top, WORLD.bottom), scale: clamp(scale, wholeWorld(size), MAX_SCALE),
});

/** Places around the first one, which is the most visited: one gig far away must not make all the others tiny. */
export const mainArea = <T extends Coordinates>(places: T[]) =>
  places.filter(({ latitude, longitude }) => Math.abs(latitude - places[0].latitude) < AREA.latitude && Math.abs(longitude - places[0].longitude) < AREA.longitude);

/** View that shows all these places. */
export function fitView(places: Coordinates[], size: Size): View {
  const points = (places.length > 0 ? places : EUROPE).map(project);
  const [left, right] = [Math.min(...points.map(({ x }) => x)), Math.max(...points.map(({ x }) => x))];
  const [top, bottom] = [Math.min(...points.map(({ y }) => y)), Math.max(...points.map(({ y }) => y))];
  const room = ({ width, height }: Size) => ({ width: Math.max(width - 2 * MARGIN, 1), height: Math.max(height - 2 * MARGIN, 1) });
  const { width, height } = room(size);
  const scale = Math.min(width / Math.max(right - left, 1), height / Math.max(bottom - top, 1), MAX_FIT_SCALE);
  return limitView({ x: (left + right) / 2, y: (top + bottom) / 2, scale }, size);
}

export const toScreen = (point: Point, view: View, { width, height }: Size): Point => ({ x: width / 2 + (point.x - view.x) * view.scale, y: height / 2 + (point.y - view.y) * view.scale });

/** Follows a drag, or two fingers: what was under `from` goes under `to`, `factor` times larger. */
export function moveView(view: View, { from, to, factor = 1 }: { from: Point; to: Point; factor?: number }, size: Size): View {
  const { scale } = limitView({ ...view, scale: view.scale * factor }, size);
  const anchor = { x: view.x + (from.x - size.width / 2) / view.scale, y: view.y + (from.y - size.height / 2) / view.scale };
  return limitView({ x: anchor.x - (to.x - size.width / 2) / scale, y: anchor.y - (to.y - size.height / 2) / scale, scale }, size);
}

const isInside = ({ x, y }: Point, { width, height }: Size) => x >= 0 && y >= 0 && x <= width && y <= height;
export const isOnScreen = (place: Coordinates, view: View, size: Size) => isInside(toScreen(project(place), view, size), size);

/** Keeps the place where it is on screen, or the middle when it is elsewhere. */
export function zoomView(view: View, factor: number, size: Size, place?: Coordinates): View {
  const anchor = place && isOnScreen(place, view, size) ? toScreen(project(place), view, size) : { x: size.width / 2, y: size.height / 2 };
  return moveView(view, { from: anchor, to: anchor, factor }, size);
}

export type Dot = Point & { key: string; name: string; radius: number };
export type LabelSide = "left" | "right";

const LETTER = 7.4;
const LINE = 18;
const GAP = 4;

export type Box = { left: number; right: number; top: number; bottom: number };
const overlap = (one: Box, other: Box) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;

/** Side of the dots where their name fits, for those that have room outside `reserved`. The first dots are served first. */
export function placeLabels(dots: Dot[], { width, height }: Size, reserved?: Box): Map<string, LabelSide> {
  const taken: (Box & { key: string })[] = dots.map(({ key, x, y, radius }) => ({ key, left: x - radius, right: x + radius, top: y - radius, bottom: y + radius }));
  if (reserved) taken.push({ key: "reserved", ...reserved });
  const sides = new Map<string, LabelSide>();
  for (const { key, name, x, y, radius } of dots) {
    const length = name.length * LETTER;
    for (const side of ["right", "left"] as const) {
      const left = side === "right" ? x + radius + GAP : x - radius - GAP - length;
      const box = { left, right: left + length, top: y - LINE / 2, bottom: y + LINE / 2 };
      if (box.left < 0 || box.right > width || box.top < 0 || box.bottom > height) continue;
      if (taken.some((other) => other.key !== key && overlap(box, other))) continue;
      taken.push({ key: `${key}-name`, ...box });
      sides.set(key, side);
      break;
    }
  }
  return sides;
}
