// src/recruit/zoned-time.ts
var DAY = 24 * 60 * 60 * 1e3;
var LAST_INSTANT = 864e13;
var clocks = /* @__PURE__ */ new Map();
function clock(timeZone) {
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
      second: "2-digit"
    });
    clocks.set(timeZone, format);
  }
  return format;
}
function zoneOffset(timeZone, instant) {
  if (timeZone === "UTC") return 0;
  const part = {};
  for (const { type, value } of clock(timeZone).formatToParts(instant)) part[type] = value;
  const year = part.era === "BC" ? 1 - Number(part.year) : Number(part.year);
  const wall = /* @__PURE__ */ new Date(0);
  wall.setUTCFullYear(year, Number(part.month) - 1, Number(part.day));
  wall.setUTCHours(Number(part.hour), Number(part.minute), Number(part.second), 0);
  return wall.getTime() - Math.floor(instant / 1e3) * 1e3;
}
function zonedStamp(timeZone, instant) {
  return new Date(instant.getTime() + zoneOffset(timeZone, instant.getTime())).toISOString();
}
function zonedInstant(timeZone, date, time, keep) {
  const wall = Date.parse(`${date}T${time}Z`);
  if (!Number.isFinite(wall)) return { kind: "invalid", instant: null };
  if (timeZone === "UTC") return { kind: "exact", instant: new Date(wall) };
  if (Math.abs(wall) > LAST_INSTANT - DAY) return { kind: "invalid", instant: null };
  const offsets = /* @__PURE__ */ new Set([zoneOffset(timeZone, wall - DAY), zoneOffset(timeZone, wall + DAY)]);
  const instants = [...offsets].map((offset) => wall - offset).filter((instant) => zoneOffset(timeZone, instant) === wall - instant).sort((a, b) => a - b);
  if (instants.length === 0) return { kind: "skipped", instant: null };
  if (instants.length === 1) return { kind: "exact", instant: new Date(instants[0]) };
  const second = keep?.getTime() === instants[1];
  return {
    kind: "repeated",
    instant: new Date(instants[second ? 1 : 0]),
    which: second ? "second" : "first"
  };
}

export {
  zonedStamp,
  zonedInstant
};
