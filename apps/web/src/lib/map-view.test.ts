import { expect, it } from "vitest";
import { fitView, isOnScreen, limitView, mainArea, moveView, placeLabels, project, toScreen, zoomView } from "./map-view";

const PARIS = { latitude: 48.85, longitude: 2.35 };
const LILLE = { latitude: 50.63, longitude: 3.06 };
const TOKYO = { latitude: 35.69, longitude: 139.69 };
const SIZE = { width: 800, height: 500 };

it("puts the north at the top and the east on the right", () => {
  expect(project(LILLE).y).toBeLessThan(project(PARIS).y);
  expect(project(TOKYO).x).toBeGreaterThan(project(PARIS).x);
  expect(project({ latitude: 0, longitude: 0 })).toEqual({ x: 18_000, y: expect.closeTo(18_000) });
});

it("shows every place asked for, on a phone too", () => {
  for (const size of [SIZE, { width: 350, height: 416 }]) {
    const view = fitView([PARIS, TOKYO], size);
    expect([PARIS, TOKYO].every((place) => isOnScreen(place, view, size))).toBe(true);
  }
});

it("does not go too close to a single city, and shows Europe without any", () => {
  expect(fitView([PARIS], SIZE).scale).toBeLessThan(limitView({ x: 0, y: 0, scale: 99 }, SIZE).scale);
  expect(isOnScreen(PARIS, fitView([], SIZE), SIZE)).toBe(true);
});

it("starts around the most visited city", () => {
  expect(mainArea([PARIS, TOKYO, LILLE])).toEqual([PARIS, LILLE]);
  expect(mainArea([])).toEqual([]);
});

it("keeps under the finger what it holds", () => {
  const view = fitView([PARIS, LILLE], SIZE);
  const from = toScreen(project(PARIS), view, SIZE);
  const to = { x: from.x + 40, y: from.y - 25 };
  const after = toScreen(project(PARIS), moveView(view, { from, to, factor: 1.2 }, SIZE), SIZE);
  expect(after).toEqual({ x: expect.closeTo(to.x), y: expect.closeTo(to.y) });
});

it("zooms around the place, within the limits", () => {
  const view = fitView([PARIS, TOKYO], SIZE);
  const closer = zoomView(view, 2, SIZE, PARIS);
  expect(closer.scale).toBeCloseTo(view.scale * 2);
  expect(toScreen(project(PARIS), closer, SIZE).x).toBeCloseTo(toScreen(project(PARIS), view, SIZE).x);
  expect(zoomView(view, 1000, SIZE).scale).toBe(zoomView(view, 2000, SIZE).scale);
  expect(zoomView(view, 0.001, SIZE).scale).toBeGreaterThan(0);
});

it("names the dots that have room, the first ones first", () => {
  const dot = (key: string, x: number, y = 100) => ({ key, name: "Bruxelles", x, y, radius: 6 });
  expect([...placeLabels([dot("a", 300), dot("b", 380), dot("edge", 790, 300)], SIZE)]).toEqual([["a", "left"], ["b", "right"], ["edge", "left"]]);
  expect(placeLabels([dot("a", 300), dot("b", 304), dot("c", 296)], SIZE).size).toBeLessThan(3);
  expect([...placeLabels([dot("a", 680)], SIZE, { left: 738, right: 800, top: 0, bottom: 150 })]).toEqual([["a", "left"]]);
});
