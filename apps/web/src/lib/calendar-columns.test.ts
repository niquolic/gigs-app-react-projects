import { expect, it } from "vitest";
import { monthColumns, weekdayColumns } from "./calendar-columns";

it("names the months from January", () => {
  const columns = monthColumns([3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], "fr");
  expect(columns).toHaveLength(12);
  expect(columns[0]).toEqual({ key: "0", name: "Janvier", tick: "J", count: 3 });
  expect(columns[11]).toMatchObject({ name: "Décembre", count: 1 });
});

it("names the days from Monday", () => {
  const columns = weekdayColumns([1, 0, 0, 0, 0, 0, 2], "en");
  expect(columns[0]).toMatchObject({ name: "Monday", tick: "Mon", count: 1 });
  expect(columns[6]).toMatchObject({ name: "Sunday", count: 2 });
});
