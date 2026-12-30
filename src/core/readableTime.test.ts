import { describe, expect, it } from "vitest";
import { formatAgo, formatHours } from "./readableTime.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

describe("formatHours", () => {
  it.each([
    [0, "0 min"],
    [1, "1 min"],
    [MINUTE, "1 min"],
    [27 * MINUTE + 55_000, "28 min"],
    [59 * MINUTE + 1, "1 h"],
    [2 * HOUR, "2 h"],
    [6 * HOUR + 52 * MINUTE + 48_000, "6 h 53 min"],
    [-5, "0 min"],
  ])("shows %i ms as %s", (ms, text) => {
    expect(formatHours(ms)).toBe(text);
  });
});

describe("formatAgo", () => {
  /** Local times, since days are the device's calendar days. */
  const now = new Date(2026, 11, 30, 14, 0).getTime();
  const at = (month: number, day: number, hour = 14, minute = 0, year = 2026) =>
    new Date(year, month - 1, day, hour, minute).getTime();

  it.each([
    [now, "just now"],
    [now + HOUR, "just now"],
    [now - 59_000, "just now"],
    [now - MINUTE, "1 minute ago"],
    [now - 59 * MINUTE, "59 minutes ago"],
    [now - HOUR, "1 hour ago"],
    [at(12, 30, 0, 5), "13 hours ago"],
    [at(12, 29, 23, 55), "yesterday"],
    [at(12, 29, 0, 5), "yesterday"],
    [at(12, 28, 23, 55), "2 days ago"],
    [at(12, 17), "13 days ago"],
    [at(12, 16), "2 weeks ago"],
    [at(11, 20), "5 weeks ago"],
    [at(10, 31), "2 months ago"],
    [at(12, 31, 14, 0, 2025), "12 months ago"],
    [at(12, 30, 14, 0, 2025), "1 year ago"],
    [at(12, 1, 14, 0, 2024), "2 years ago"],
  ])("shows %i as %s", (then, text) => {
    expect(formatAgo(then, now)).toBe(text);
  });

  it("counts minutes across midnight", () => {
    const midnight = new Date(2026, 11, 30).getTime();
    expect(formatAgo(midnight - 10 * MINUTE, midnight + 10 * MINUTE)).toBe(
      "20 minutes ago",
    );
  });
});
