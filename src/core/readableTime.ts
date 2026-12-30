// Times and dates in words for the library (issue #101), where a rough
// answer reads faster than the reader's exact `formatDuration`.

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/**
 * A length of time as "45 min", "2 h" or "6 h 53 min", rounded up to the
 * minute, so "0 min" shows only when no time is left.
 */
export function formatHours(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / MINUTE));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

/**
 * How long before `now` the time `then` was, to go after a word such as
 * "Opened": "just now", "5 minutes ago", "2 hours ago", "yesterday",
 * "3 days ago", up to years. Days are calendar days in the device's time
 * zone, so last night is "yesterday" in the morning. A `then` after `now`,
 * from a clock set back, is "just now".
 */
export function formatAgo(then: number, now: number): string {
  const minutes = Math.floor((now - then) / MINUTE);
  if (minutes < 1) return "just now";
  if (minutes < 60) return ago(minutes, "minute");
  const days = calendarDays(then, now);
  if (days === 0) return ago(Math.floor(minutes / 60), "hour");
  if (days === 1) return "yesterday";
  if (days < 14) return ago(days, "day");
  if (days < 60) return ago(Math.floor(days / 7), "week");
  if (days < 365) return ago(Math.floor(days / 30), "month");
  return ago(Math.floor(days / 365), "year");
}

function ago(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** Midnights between two times, in the device's time zone. */
function calendarDays(then: number, now: number): number {
  const midnight = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);
  // Rounded, since a day is 23 or 25 hours long when the clocks change.
  return Math.round((midnight(now) - midnight(then)) / DAY);
}
