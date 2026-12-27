import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countdownParts, formatGigDate, formatPlace, formatRating, isUpcoming } from "./format";

describe("format", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 25, 23, 30)); });
  afterEach(() => { vi.useRealTimers(); });

  it("counts a gig as seen on its own day", () => {
    expect(isUpcoming("2026-12-24")).toBe(false);
    expect(isUpcoming("2026-12-25T00:00:00Z")).toBe(false);
    expect(isUpcoming("2026-12-26")).toBe(true);
  });

  it("keeps the calendar day whatever the time zone", () => {
    expect(formatGigDate("2026-01-01T00:00:00Z", "fr", { day: "numeric", month: "long", year: "numeric" })).toBe("1 janvier 2026");
  });

  it("splits the countdown around its number", () => {
    expect(countdownParts("2027-01-06", "fr")).toEqual({ before: "dans", number: "12", after: "jours" });
    expect(countdownParts("2026-12-26", "fr")).toEqual({ before: "demain", number: "", after: "" });
    expect(countdownParts("2027-01-06", "en")).toEqual({ before: "in", number: "12", after: "days" });
  });

  it("writes ratings and places", () => {
    expect(formatRating(4.5, "fr")).toBe("4,5");
    expect(formatPlace({ venue: "Olympia", city: "" })).toBe("Olympia");
    expect(formatPlace({ venue: "Olympia", city: "Paris" })).toBe("Olympia · Paris");
  });
});
