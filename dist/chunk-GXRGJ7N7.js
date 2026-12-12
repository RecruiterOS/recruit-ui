import {
  recordTouchIcon,
  recordTouchTitle
} from "./chunk-C4LVNQ6N.js";
import {
  zonedStamp
} from "./chunk-IDTIIW4X.js";
import {
  CandidateActivityTimeline
} from "./chunk-FPLDJDX4.js";

// src/recruit/record-touch-timeline.tsx
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { jsx } from "react/jsx-runtime";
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
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const periodOf = (instant) => zonedStamp(zone, instant).slice(0, groupBy === "day" ? 10 : 7);
  const today = zonedStamp(zone, now ?? /* @__PURE__ */ new Date()).slice(0, 10);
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
      icon: recordTouchIcon(touch.channel),
      // A meeting has no direction that matters.
      iconTone: touch.direction === "in" && touch.channel !== "meeting" ? "success" : "muted",
      title: recordTouchTitle(touch, labels),
      subtitle: touch.detail || void 0,
      timestamp: instant ? /* @__PURE__ */ jsx("time", { dateTime: instant.toISOString(), children: clock.format(instant) }) : void 0,
      body: touch.body,
      actions: touch.actions,
      attributes: { "data-channel": touch.channel, "data-direction": touch.direction }
    });
  }
  for (const group of groups) group.count = group.items.length;
  const labelled = rest["aria-label"] != null || rest["aria-labelledby"] != null;
  return /* @__PURE__ */ jsx(
    Stack,
    {
      "data-slot": "record-touch-timeline",
      "data-group-by": groupBy,
      gap: "none",
      ...rest,
      role: role ?? (labelled ? "region" : void 0),
      children: /* @__PURE__ */ jsx(
        CandidateActivityTimeline,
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

export {
  RecordTouchTimeline
};
