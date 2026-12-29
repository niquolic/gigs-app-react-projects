// Writes src/assets/world-map.json, the outlines drawn by src/app/ui/world-map.tsx. Only to run again for a new map:
//   npm pack world-atlas@2.0.2 && tar xzf world-atlas-2.0.2.tgz
//   node scripts/build-world-map.mjs package/countries-50m.json
// Source: Natural Earth (public domain), through world-atlas. The result holds one SVG path per country, by ISO code,
// in the units of src/lib/map-view.ts.
import { readFileSync, writeFileSync } from "node:fs";

const SCALE = 100;
const MAX_LATITUDE = 83.7;
const MIN_LATITUDE = -56;
/** Half a pixel at the closest zoom, in degrees. */
const TOLERANCE = 0.02;
/** Smaller islands are left out, unless they are all there is. */
const MIN_SIZE = 0.08;

/** The source gives them no ISO code, or not the one of the list of cities. */
const CODES_BY_NAME = { Kosovo: "XK", "N. Cyprus": "CY", Somaliland: "SO" };
const SKIPPED = new Set(["Antarctica"]);

const world = JSON.parse(readFileSync(process.argv[2], "utf8"));
const { scale, translate } = world.transform;

const radians = (degrees) => (degrees * Math.PI) / 180;
const project = ([longitude, latitude]) => {
  const y = Math.min(MAX_LATITUDE, Math.max(MIN_LATITUDE, latitude));
  return [Math.round((longitude + 180) * SCALE), Math.round((180 - (Math.log(Math.tan(Math.PI / 4 + radians(y) / 2)) * 180) / Math.PI) * SCALE)];
};

/** Douglas-Peucker. Done on the shared borders, so that two neighbours still fit together. */
function simplify(points) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points.at(-1);
  const length = Math.hypot(bx - ax, by - ay);
  let farthest = 0;
  let distance = 0;
  points.forEach(([x, y], index) => {
    const gap = length === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((by - ay) * x - (bx - ax) * y + bx * ay - by * ax) / length;
    if (gap > distance) { distance = gap; farthest = index; }
  });
  if (distance <= TOLERANCE) return [points[0], points.at(-1)];
  return [...simplify(points.slice(0, farthest + 1)).slice(0, -1), ...simplify(points.slice(farthest))];
}

const arcs = world.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return simplify(arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }));
});
/** Russia goes over the edge of the map, at 180 degrees: its last islands are drawn after the edge rather than on the other side. */
const EAST_OF_RUSSIA = -160;
function ringOf(indexes, code) {
  let shift = 0;
  let previous = null;
  const ring = indexes.flatMap((index) => (index < 0 ? arcs[~index].toReversed() : arcs[index]).slice(0, -1)).map(([longitude, latitude]) => {
    if (previous !== null && Math.abs(longitude - previous) > 180) shift += longitude < previous ? 360 : -360;
    previous = longitude;
    return [longitude + shift, latitude];
  });
  const longitudes = ring.map(([longitude]) => longitude);
  const turn = Math.min(...longitudes) < -180.5 || (code === "RU" && Math.max(...longitudes) < EAST_OF_RUSSIA) ? 360 : 0;
  return ring.map(([longitude, latitude]) => [longitude + turn, latitude]);
}

const sizeOf = (ring) => {
  const [xs, ys] = [0, 1].map((axis) => ring.map((point) => point[axis]));
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
};
const isCrimea = (ring) => ring.every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.5);

function pathOf(ring) {
  const [start, ...others] = ring.map(project);
  let [x, y] = start;
  const steps = [];
  for (const [nextX, nextY] of others) {
    if (nextX === x && nextY === y) continue;
    steps.push(`${nextX - x} ${nextY - y}`);
    [x, y] = [nextX, nextY];
  }
  return steps.length < 2 ? "" : `M${start[0]} ${start[1]}l${steps.join(" ").replaceAll(" -", "-")}z`;
}

const numericCodes = new Map(JSON.parse(readFileSync(new URL("./country-codes.json", import.meta.url), "utf8")));
const paths = {};
const add = (code, path) => { if (path) paths[code] = (paths[code] ?? "") + path; };

for (const { id, properties: { name }, type, arcs: shape } of world.objects.countries.geometries) {
  if (SKIPPED.has(name)) continue;
  const code = CODES_BY_NAME[name] ?? numericCodes.get(id) ?? name;
  const rings = (type === "Polygon" ? [shape] : shape).flat().map((ring) => ringOf(ring, code));
  const largest = Math.max(...rings.map(sizeOf));
  for (const ring of rings) {
    if (sizeOf(ring) < MIN_SIZE && sizeOf(ring) < largest) continue;
    // Ukraine in international law, and in the list of cities.
    add(code === "RU" && isCrimea(ring) ? "UA" : code, pathOf(ring));
  }
}

writeFileSync(new URL("../src/assets/world-map.json", import.meta.url), `${JSON.stringify(paths)}\n`);
console.log(`${Object.keys(paths).length} countries`);
