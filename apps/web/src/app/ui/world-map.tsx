"use client";

import { memo, useRef, useState, type PointerEvent } from "react";
import { fitView, isOnScreen, limitView, mainArea, moveView, placeLabels, project, toScreen, zoomView, type Coordinates, type Point, type Size, type View } from "../../lib/map-view";
import { useLoaded } from "../../lib/use-loaded";
import { useSize } from "../../lib/use-size";
import Button from "./button";
import Icon, { type IconName } from "./line-icon";

export type MapPlace = Coordinates & { key: string; name: string; count: number };

type WorldMapProps = {
  /** Largest count first: their names are shown first. */
  places: MapPlace[];
  /** Codes of the countries to colour. */
  countries: string[];
  home?: Coordinates | null;
  selected: string | null;
  onSelect: (key: string) => void;
  labels: { map: string; zoomIn: string; zoomOut: string; showAll: string };
};

const ZOOM = 1.8;
/** Scale that shows the surroundings of a chosen city. */
const CLOSE_SCALE = 0.12;
/** Under this distance in pixels, a drag is a click. */
const CLICK_SLIP = 5;
const MIN_RADIUS = 6;
const MAX_RADIUS = 20;
/** Corner of the zoom buttons: a name under them could not be read. */
const CONTROLS = { width: 62, height: 150 };

const loadOutlines = async () => (await import("../../assets/world-map.json")).default as Record<string, string>;
/** Smaller when the whole world is shown. */
const radiusOf = (count: number, scale: number) => Math.min(MIN_RADIUS + 2.4 * Math.sqrt(count - 1), MAX_RADIUS) * Math.min(0.6 + 4 * scale, 1);

/** Drawn again only when the countries change, not at each move. */
const Outlines = memo(function Outlines({ outlines, countries }: { outlines: Record<string, string>; countries: string[] }) {
  return Object.entries(outlines).map(([code, path]) => <path key={code} d={path} className={`stroke-ink ${countries.includes(code) ? "fill-yellow" : "fill-grey"}`} strokeWidth={0.75} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />);
});

/** Where the fingers are, or the mouse: their middle, and how far apart they are. */
function readGrip(pointers: Point[]) {
  const middle = (axis: "x" | "y") => pointers.reduce((total, pointer) => total + pointer[axis], 0) / pointers.length;
  const center = { x: middle("x"), y: middle("y") };
  return { center, spread: pointers.length < 2 ? 0 : Math.hypot(pointers[0].x - center.x, pointers[0].y - center.y) };
}

/** Map of the world with a dot for each place, drawn by the site itself: nothing is asked to another one. */
export default function WorldMap({ places, countries, home, selected, onSelect, labels }: WorldMapProps) {
  const { ref, size } = useSize<HTMLDivElement>();
  const { data: outlines } = useLoaded(loadOutlines);
  // Null until the user moves the map: it then shows where most of the gigs are.
  const [moved, setMoved] = useState<View | null>(null);
  const [shownKey, setShownKey] = useState(selected);
  const pointers = useRef(new Map<number, Point>());
  const slip = useRef(0);

  const firstView = (room: Size) => fitView(mainArea(places), room);

  // A city chosen elsewhere on the page comes to the middle, unless it is already well in view.
  if (selected !== shownKey) {
    setShownKey(selected);
    const place = places.find(({ key }) => key === selected);
    if (place && size) {
      const view = moved ?? firstView(size);
      if (view.scale < CLOSE_SCALE || !isOnScreen(place, view, size)) setMoved(limitView({ ...project(place), scale: Math.max(view.scale, CLOSE_SCALE) }, size));
    }
  }

  const view = size && (moved ? limitView(moved, size) : firstView(size));

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if (pointers.current.size === 0) slip.current = 0;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!size || !view || !pointers.current.has(event.pointerId)) return;
    const before = readGrip([...pointers.current.values()]);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = readGrip([...pointers.current.values()]);
    slip.current += Math.hypot(after.center.x - before.center.x, after.center.y - before.center.y);
    if (slip.current < CLICK_SLIP && pointers.current.size === 1) return;
    // Only now: capturing the pointer at once would take the clicks away from the dots.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const inside = ({ x, y }: Point) => ({ x: x - left, y: y - top });
    const factor = before.spread > 0 && after.spread > 0 ? after.spread / before.spread : 1;
    setMoved((current) => moveView(current ?? view, { from: inside(before.center), to: inside(after.center), factor }, size));
  }

  const release = (event: PointerEvent<HTMLDivElement>) => { pointers.current.delete(event.pointerId); };
  const zoom = (factor: number) => { if (size && view) setMoved(zoomView(view, factor, size, places.find(({ key }) => key === selected) ?? places[0])); };

  const buttons: { icon: IconName; label: string; onClick: () => void }[] = [
    { icon: "plus", label: labels.zoomIn, onClick: () => zoom(ZOOM) },
    { icon: "minus", label: labels.zoomOut, onClick: () => zoom(1 / ZOOM) },
    { icon: "expand", label: labels.showAll, onClick: () => { if (size) setMoved(fitView(home ? [...places, home] : places, size)); } },
  ];

  return (
    <div className="on-color relative overflow-hidden border-2 bg-sky" role="group" aria-label={labels.map}>
      {/* A finger that goes up or down scrolls the page. */}
      <div ref={ref} className="relative h-[26rem] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[34rem]" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={release} onPointerCancel={release} onPointerLeave={(event) => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) release(event); }}>
        {size && view && <MapContent view={view} size={size} outlines={outlines} countries={countries} places={places} home={home} selected={selected} onSelect={(key) => { if (slip.current < CLICK_SLIP) onSelect(key); }} />}
      </div>
      <div className="on-page absolute right-2.5 top-2.5 grid border-2 border-ink bg-page">
        {buttons.map(({ icon, label, onClick }) => <Button key={icon} variant="icon" aria-label={label} title={label} onClick={onClick}><Icon name={icon} className="size-5" /></Button>)}
      </div>
    </div>
  );
}

type MapContentProps = Omit<WorldMapProps, "labels"> & { view: View; size: Size; outlines: Record<string, string> | null };

function MapContent({ view, size, outlines, countries, places, home, selected, onSelect }: MapContentProps) {
  const { width, height } = size;
  const dots = places.map((place) => ({ ...place, ...toScreen(project(place), view, size), radius: radiusOf(place.count, view.scale) }));
  const visible = dots.filter(({ x, y, radius }) => x > -radius && y > -radius && x < width + radius && y < height + radius);
  // The chosen one is always named.
  const sides = placeLabels(visible.toSorted((one, other) => Number(other.key === selected) - Number(one.key === selected)), size, { left: width - CONTROLS.width, right: width, top: 0, bottom: CONTROLS.height });
  const start = home && toScreen(project(home), view, size);
  const end = dots.find(({ key }) => key === selected);

  return (
    <>
      <svg className="absolute inset-0 size-full" viewBox={`${view.x - width / 2 / view.scale} ${view.y - height / 2 / view.scale} ${width / view.scale} ${height / view.scale}`} aria-hidden="true">
        {outlines && <Outlines outlines={outlines} countries={countries} />}
      </svg>
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        {start && end && <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="stroke-ink" strokeWidth={2.5} strokeDasharray="7 6" />}
        {start && <rect x={start.x - 6} y={start.y - 6} width={12} height={12} transform={`rotate(45 ${start.x} ${start.y})`} className="fill-white stroke-ink" strokeWidth={2.5} />}
      </svg>
      {/* The list of the cities, under the map, does the same with a keyboard or a screen reader. Small dots stay above the large ones. */}
      <div aria-hidden="true">
        {visible.map(({ key, name, x, y, radius, count }) => {
          const side = sides.get(key);
          return (
            <button key={key} type="button" tabIndex={-1} title={`${name} (${count})`} className="absolute grid size-0 cursor-pointer place-items-center" style={{ left: x, top: y }} onClick={() => onSelect(key)}>
              <span className={`absolute rounded-full border-2 border-ink ${key === selected ? "bg-white" : "bg-red"}`} style={{ width: 2 * radius, height: 2 * radius }} />
              {side && <span className={`absolute whitespace-nowrap text-[13px] font-bold leading-none [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_3px_#fff] ${side === "right" ? "left-0" : "right-0"}`} style={{ [side === "right" ? "marginLeft" : "marginRight"]: radius + 4 }}>{name}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
