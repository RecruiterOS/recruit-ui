"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }


var _chunkJHU6ESXAcjs = require('./chunk-JHU6ESXA.cjs');


var _chunkJUY4PGRAcjs = require('./chunk-JUY4PGRA.cjs');


var _chunkEERGFLGLcjs = require('./chunk-EERGFLGL.cjs');

// src/recruit/record-touch-timeline.tsx
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _jsxruntime = require('react/jsx-runtime');
var LABELS = {
  today: "Today",
  noDate: "No date"
};
function instantOf(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
function RecordTouchTimeline({
  touches,
  groupBy = "day",
  loading = false,
  empty = { title: "No messages, calls or meetings yet" },
  spacing,
  labels,
  timelineLabels,
  locale = "en-GB",
  timeZone,
  now,
  role,
  ...rest
}) {
  const text = { ...LABELS, ...labels };
  const zone = _nullishCoalesce(timeZone, () => ( new Intl.DateTimeFormat().resolvedOptions().timeZone));
  const periodOf = (instant) => _chunkJUY4PGRAcjs.zonedStamp.call(void 0, zone, instant).slice(0, groupBy === "day" ? 10 : 7);
  const today = _chunkJUY4PGRAcjs.zonedStamp.call(void 0, zone, _nullishCoalesce(now, () => ( /* @__PURE__ */ new Date()))).slice(0, 10);
  const heading = (instant, period) => {
    if (groupBy === "month") {
      return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: zone }).format(instant);
    }
    if (period === today) return text.today;
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      // A day in another year says which.
      ...period.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" },
      timeZone: zone
    }).format(instant);
  };
  const clock = new Intl.DateTimeFormat(locale, {
    // Under a month's heading the time alone doesn't say which day.
    ...groupBy === "month" ? { day: "numeric", month: "short" } : {},
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: zone
  });
  const dated = touches.map((touch) => ({ touch, instant: instantOf(touch.occurredAt) })).sort((a, b) => {
    if (!a.instant || !b.instant) return Number(!a.instant) - Number(!b.instant);
    return b.instant.getTime() - a.instant.getTime();
  });
  const groups = [];
  const byPeriod = /* @__PURE__ */ new Map();
  for (const { touch, instant } of dated) {
    const period = instant ? periodOf(instant) : "no-date";
    let items = byPeriod.get(period);
    if (!items) {
      items = [];
      byPeriod.set(period, items);
      groups.push({ id: period, label: instant ? heading(instant, period) : text.noDate, items });
    }
    items.push({
      id: touch.id,
      icon: _chunkJHU6ESXAcjs.recordTouchIcon.call(void 0, touch.channel),
      // A meeting has no direction that matters.
      iconTone: touch.direction === "in" && touch.channel !== "meeting" ? "success" : "muted",
      title: _chunkJHU6ESXAcjs.recordTouchTitle.call(void 0, touch, labels),
      subtitle: touch.detail || void 0,
      timestamp: instant ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "time", { dateTime: instant.toISOString(), children: clock.format(instant) }) : void 0,
      body: touch.body,
      actions: touch.actions,
      attributes: { "data-channel": touch.channel, "data-direction": touch.direction }
    });
  }
  for (const group of groups) group.count = group.items.length;
  const labelled = rest["aria-label"] != null || rest["aria-labelledby"] != null;
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _stack.Stack,
    {
      "data-slot": "record-touch-timeline",
      "data-group-by": groupBy,
      gap: "none",
      ...rest,
      role: _nullishCoalesce(role, () => ( (labelled ? "region" : void 0))),
      children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _chunkEERGFLGLcjs.CandidateActivityTimeline,
        {
          groups,
          loading,
          empty,
          spacing,
          labels: timelineLabels
        }
      )
    }
  );
}



exports.RecordTouchTimeline = RecordTouchTimeline;
