/**
 * Wall-clock time in an IANA time zone, for a form whose date and time
 * fields are in a zone other than UTC. Built on `Intl` alone: no zone data
 * ships here, and a zone the runtime doesn't know throws a RangeError, as
 * `Intl.DateTimeFormat` does.
 */

const DAY = 24 * 60 * 60 * 1000;
/** The last instant a Date holds. */
const LAST_INSTANT = 8.64e15;

const clocks = new Map<string, Intl.DateTimeFormat>();

function clock(timeZone: string) {
  let format = clocks.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      era: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    clocks.set(timeZone, format);
  }
  return format;
}

/** How far the zone's clocks are ahead of UTC at an instant, in milliseconds. */
export function zoneOffset(timeZone: string, instant: number): number {
  if (timeZone === "UTC") return 0;
  const part: Record<string, string> = {};
  for (const { type, value } of clock(timeZone).formatToParts(instant)) part[type] = value;
  const year = part.era === "BC" ? 1 - Number(part.year) : Number(part.year);
  // Not Date.UTC, which reads a year under 100 as one in the 1900s.
  const wall = new Date(0);
  wall.setUTCFullYear(year, Number(part.month) - 1, Number(part.day));
  wall.setUTCHours(Number(part.hour), Number(part.minute), Number(part.second), 0);
  // The zone's clock is read to the second, so the instant is taken to it too.
  return wall.getTime() - Math.floor(instant / 1000) * 1000;
}

/**
 * The zone's wall clock at an instant, as an ISO stamp: its date and time
 * are the zone's, and its "Z" stands for the zone, not for UTC.
 */
export function zonedStamp(timeZone: string, instant: Date): string {
  return new Date(instant.getTime() + zoneOffset(timeZone, instant.getTime())).toISOString();
}

/** What a date and a time on a zone's wall clock come to. */
export type ZonedInstant =
  /** Nothing that reads as a date and a time. */
  | { kind: "invalid"; instant: null }
  /** One instant, as on all but two nights a year. */
  | { kind: "exact"; instant: Date }
  /**
   * No instant: the clocks went forward over this time, so that day's clock
   * never showed it.
   */
  | { kind: "skipped"; instant: null }
  /**
   * Two instants: the clocks went back over this time, so that day's clock
   * showed it twice. `instant` is the one taken, and `which` says which.
   */
  | { kind: "repeated"; instant: Date; which: "first" | "second" };

/**
 * The instant at which a zone's wall clock shows a date (`2027-03-28`) and a
 * time (`09:30`, with seconds if given).
 *
 * A time the clocks skipped has no instant, and none is made up for it: the
 * caller asks for another time. A time the clocks showed twice is taken as
 * the first, the one before they went back, as `java.time` and `Temporal` do
 * by default; unless `keep` is the second, in which case it is kept, so that
 * saving an appointment already booked for the second, with its time
 * untouched, doesn't move it an hour earlier.
 */
export function zonedInstant(timeZone: string, date: string, time: string, keep?: Date): ZonedInstant {
  const wall = Date.parse(`${date}T${time}Z`);
  if (!Number.isFinite(wall)) return { kind: "invalid", instant: null };
  if (timeZone === "UTC") return { kind: "exact", instant: new Date(wall) };
  // A day either side has to be a date too.
  if (Math.abs(wall) > LAST_INSTANT - DAY) return { kind: "invalid", instant: null };
  // Every instant that could show this wall time is within a day of it, and
  // shows it only under the offset in force at that instant. A zone changes
  // offset at most once in the two days around it, so the offsets a day
  // either side are all there are to try.
  const offsets = new Set([zoneOffset(timeZone, wall - DAY), zoneOffset(timeZone, wall + DAY)]);
  const instants = [...offsets]
    .map((offset) => wall - offset)
    .filter((instant) => zoneOffset(timeZone, instant) === wall - instant)
    .sort((a, b) => a - b);

  if (instants.length === 0) return { kind: "skipped", instant: null };
  if (instants.length === 1) return { kind: "exact", instant: new Date(instants[0]!) };
  const second = keep?.getTime() === instants[1];
  return {
    kind: "repeated",
    instant: new Date(instants[second ? 1 : 0]!),
    which: second ? "second" : "first",
  };
}
