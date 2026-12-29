import { expect, it } from "vitest";
import { earthTours, formatDistance, placeDetail } from "./places";

const nimes = { id: 1, name: "Nîmes", region: "Gard", countryCode: "FR", latitude: 43.8, longitude: 4.4 };

it("tells a city from the others of the same name", () => {
  expect(placeDetail(nimes, "fr")).toBe("Gard, France");
  expect(placeDetail({ ...nimes, name: "Berlin", region: "Berlin", countryCode: "DE" }, "en")).toBe("Germany");
  expect(placeDetail({ ...nimes, region: "" }, "fr")).toBe("France");
});

it("writes distances in the language of the member", () => {
  expect(formatDistance(12_345, "en")).toBe("12,345\u00a0km");
  expect(formatDistance(12_345, "fr")).toMatch(/^12\s345\u00a0km$/);
});

it("counts the tours of the earth from the first full one", () => {
  expect(earthTours(40_074, "fr")).toBeNull();
  expect(earthTours(60_113, "fr")).toBe("1,5");
});
