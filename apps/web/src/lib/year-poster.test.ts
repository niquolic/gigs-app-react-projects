import { expect, it } from "vitest";
import { posterGrid } from "./year-poster";

// Room of the tickets on the poster.
const ROOM = { width: 1880, height: 2120 };

it.each([1, 2, 7, 23, 60, 120, 366, 1000])("fits %i tickets on the poster", (count) => {
  const { columns, width, height, gap } = posterGrid(count);
  const rows = Math.ceil(count / columns);
  expect(columns * width + (columns - 1) * gap).toBeLessThanOrEqual(ROOM.width + 0.01);
  expect(rows * height + (rows - 1) * gap).toBeLessThanOrEqual(ROOM.height + 0.01);
  expect(height).toBeGreaterThan(0);
});
