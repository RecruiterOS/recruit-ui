import { describe, expect, it } from "vitest";

import { zonedInstant, zonedStamp, zoneOffset } from "./zoned-time";

const HOUR = 60 * 60 * 1000;
const iso = (result: { instant: Date | null }) => result.instant?.toISOString() ?? null;

describe("a zone's wall clock", () => {
  it("reads a date and a time in the zone, summer and winter", () => {
    // British Summer Time is an hour ahead of UTC; winter is not.
    expect(zonedInstant("Europe/London", "2027-07-12", "14:00")).toEqual({
      kind: "exact",
      instant: new Date("2027-07-12T13:00:00.000Z"),
    });
    expect(iso(zonedInstant("Europe/London", "2027-01-12", "14:00"))).toBe("2027-01-12T14:00:00.000Z");
    expect(iso(zonedInstant("America/New_York", "2027-07-12", "09:30"))).toBe("2027-07-12T13:30:00.000Z");
    // Half-hour zones, and seconds where the form holds them.
    expect(iso(zonedInstant("Asia/Kolkata", "2027-01-12", "20:00:15.250"))).toBe("2027-01-12T14:30:15.250Z");
    // East of the date line the wall clock's date is a day ahead of UTC's.
    expect(iso(zonedInstant("Pacific/Auckland", "2027-01-13", "08:00"))).toBe("2027-01-12T19:00:00.000Z");
    expect(iso(zonedInstant("UTC", "2027-07-12", "14:00"))).toBe("2027-07-12T14:00:00.000Z");
  });

  it("writes an instant back as the zone's date and time", () => {
    expect(zonedStamp("Europe/London", new Date("2027-07-12T13:00:00Z"))).toBe("2027-07-12T14:00:00.000Z");
    expect(zonedStamp("America/New_York", new Date("2027-01-13T02:30:15.250Z"))).toBe("2027-01-12T21:30:15.250Z");
    expect(zonedStamp("UTC", new Date("2027-07-12T13:00:00Z"))).toBe("2027-07-12T13:00:00.000Z");
    expect(zoneOffset("Europe/London", Date.parse("2027-07-12T13:00:00Z"))).toBe(HOUR);
    expect(zoneOffset("Asia/Kolkata", 0)).toBe(5.5 * HOUR);
  });

  it("has no instant for a time the clocks skip, and makes none up", () => {
    // London's clocks go from 01:00 to 02:00 on 28 March 2027.
    expect(zonedInstant("Europe/London", "2027-03-28", "01:30")).toEqual({ kind: "skipped", instant: null });
    expect(zonedInstant("Europe/London", "2027-03-28", "01:00").kind).toBe("skipped");
    // Either side of the gap is an ordinary time.
    expect(iso(zonedInstant("Europe/London", "2027-03-28", "00:59"))).toBe("2027-03-28T00:59:00.000Z");
    expect(iso(zonedInstant("Europe/London", "2027-03-28", "02:00"))).toBe("2027-03-28T01:00:00.000Z");
    // New York's go from 02:00 to 03:00 on 14 March 2027.
    expect(zonedInstant("America/New_York", "2027-03-14", "02:30").kind).toBe("skipped");
    // Samoa skipped a whole day when it crossed the date line.
    expect(zonedInstant("Pacific/Apia", "2011-12-30", "12:00").kind).toBe("skipped");
  });

  it("takes the first of a time the clocks show twice, and says which it took", () => {
    // London's clocks go from 02:00 back to 01:00 on 31 October 2027.
    expect(zonedInstant("Europe/London", "2027-10-31", "01:30")).toEqual({
      kind: "repeated",
      instant: new Date("2027-10-31T00:30:00.000Z"),
      which: "first",
    });
    // The hour either side happens once.
    expect(zonedInstant("Europe/London", "2027-10-31", "00:59").kind).toBe("exact");
    expect(iso(zonedInstant("Europe/London", "2027-10-31", "02:00"))).toBe("2027-10-31T02:00:00.000Z");
    // Lord Howe Island's clocks go back half an hour, so only half an hour repeats.
    expect(zonedInstant("Australia/Lord_Howe", "2027-04-04", "01:45")).toEqual({
      kind: "repeated",
      instant: new Date("2027-04-03T14:45:00.000Z"),
      which: "first",
    });
    expect(zonedInstant("Australia/Lord_Howe", "2027-04-04", "01:15").kind).toBe("exact");
  });

  it("keeps the second of the two when that is the instant already held", () => {
    const second = new Date("2027-10-31T01:30:00.000Z");
    expect(zonedInstant("Europe/London", "2027-10-31", "01:30", second)).toEqual({
      kind: "repeated",
      instant: second,
      which: "second",
    });
    // Only for that very time: anything else held changes nothing.
    expect(zonedInstant("Europe/London", "2027-10-31", "01:45", second)).toMatchObject({ which: "first" });
    expect(zonedInstant("Europe/London", "2027-10-31", "01:30", new Date("2027-10-30T12:00:00Z"))).toMatchObject({ which: "first" });
    // Both instants read back as the same wall time.
    expect(zonedStamp("Europe/London", second)).toBe("2027-10-31T01:30:00.000Z");
    expect(zonedStamp("Europe/London", new Date("2027-10-31T00:30:00Z"))).toBe("2027-10-31T01:30:00.000Z");
  });

  it("makes nothing of what isn't a date and a time, and refuses a zone it doesn't know", () => {
    for (const [date, time] of [["", ""], ["2027-07-12", ""], ["", "14:00"], ["2027-07-12", "25:00"]]) {
      expect(zonedInstant("Europe/London", date!, time!)).toEqual({ kind: "invalid", instant: null });
    }
    // The far end of what a Date holds, where a day later is no date at all.
    expect(zonedInstant("Europe/London", "+275760-09-13", "00:00").kind).toBe("invalid");
    expect(() => zonedInstant("Fictional/Nowhere", "2027-07-12", "14:00")).toThrow(RangeError);
  });
});
