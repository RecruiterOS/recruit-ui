"use client";

import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import type { ReactNode } from "react";

import {
  CandidateActivityTimeline,
  type CandidateActivityGroup,
  type CandidateActivityItem,
  type CandidateActivityTimelineLabels,
  type CandidateActivityTimelineProps,
} from "./candidate-activity-timeline";
import type { CandidateEmptyCopy } from "./candidate-empty-copy";
import {
  recordTouchIcon,
  recordTouchTitle,
  type RecordTouchLabelOverrides,
  type RecordTouchLabels,
  type RecordTouchSummary,
} from "./record-touch";
import { zonedStamp } from "./zoned-time";

export * from "./record-touch";

/** One message, call or meeting recorded with a person. */
export interface RecordTouchItem extends RecordTouchSummary {
  /** Unique within the timeline; the row's React key. */
  id: string;
  /** When it happened: an ISO string or a Date. */
  occurredAt: string | Date;
  /** What was said, or the summary of a call or meeting. Shown behind the row's toggle. */
  body?: string;
  /** A muted line under the title, such as the company, the job and who logged it. */
  detail?: string;
  /** A control under the title, such as `RecordActivityUndo`. */
  actions?: ReactNode;
}

/** Host-owned wording for the touch timeline's fixed parts. */
export interface RecordTouchTimelineLabels extends RecordTouchLabels {
  /** The heading of the day `now` falls on, when grouping by day. */
  today: string;
  /** The heading over touches whose `occurredAt` is no date, which come last. */
  noDate: string;
}

export type RecordTouchTimelineLabelOverrides = RecordTouchLabelOverrides &
  Partial<Pick<RecordTouchTimelineLabels, "today" | "noDate">>;

export interface RecordTouchTimelineProps extends Omit<CandidateActivityTimelineProps, "groups" | "labels"> {
  /** The touches, in any order: the timeline sorts them newest first. */
  touches: readonly RecordTouchItem[];
  /**
   * The periods the touches are grouped under: `day` (the default: "Today",
   * then "Monday 7 December") for everyone's activity, or `month`
   * ("December 2026") for one person's own timeline, whose rows then show
   * the day before the time.
   */
  groupBy?: "day" | "month";
  /** The blank slate's wording. Defaults to "No messages, calls or meetings yet". */
  empty?: CandidateEmptyCopy;
  /** The words of a row's title and of the day headings. */
  labels?: RecordTouchTimelineLabelOverrides;
  /** `CandidateActivityTimeline`'s own wording: the toggle over a row's body. */
  timelineLabels?: Partial<CandidateActivityTimelineLabels>;
  /** The locale the dates and times are worded for. Defaults to `en-GB`. */
  locale?: string;
  /**
   * The IANA time zone whose days, months and clock the touches are read
   * in, such as `Europe/London`. Defaults to the reader's own.
   */
  timeZone?: string;
  /** Test/story override for which day is today. Production callers should let the component use now. */
  now?: Date;
}

const LABELS: Pick<RecordTouchTimelineLabels, "today" | "noDate"> = {
  today: "Today",
  noDate: "No date",
};

function instantOf(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * The messages, calls and meetings recorded with someone, or with everyone,
 * newest first, grouped by day or by month and drawn with
 * `CandidateActivityTimeline`: each touch a row with its channel's glyph
 * (green on one the person sent), a title such as "Call to Alex Sample" or,
 * with nobody named, "Email from them", the host's `detail` line, the time,
 * what was said behind a toggle, and the host's `actions`, such as
 * `RecordActivityUndo` on one logged by hand. Each period's heading counts
 * its touches. A skeleton shows while it loads, and the kit's empty state
 * when there is nothing.
 *
 * The host owns the records and passes them in any order; the timeline only
 * sorts, groups and words them. A touch whose time is no date isn't dropped:
 * it comes last, under its own heading. `recordTouchTitle`, `recordTouchIcon`
 * and `recordTouchChannelLabels` are the same words and glyphs for a row
 * drawn elsewhere.
 *
 * The root is marked `data-slot="record-touch-timeline"` with `data-group-by`;
 * the `CandidateActivityTimeline` inside it keeps its own slots, and each
 * row carries `data-channel` and `data-direction`. Given an `aria-label` or
 * `aria-labelledby`, the root is a `region` (a host `role` wins).
 */
export function RecordTouchTimeline({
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
}: RecordTouchTimelineProps) {
  const text = { ...LABELS, ...labels };
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  // The zone's wall clock as an ISO stamp: its first ten characters are the day, its first seven the month.
  const periodOf = (instant: Date) => zonedStamp(zone, instant).slice(0, groupBy === "day" ? 10 : 7);
  const today = zonedStamp(zone, now ?? new Date()).slice(0, 10);

  const heading = (instant: Date, period: string): string => {
    if (groupBy === "month") {
      return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: zone }).format(instant);
    }
    if (period === today) return text.today;
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      // A day in another year says which.
      ...(period.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }),
      timeZone: zone,
    }).format(instant);
  };
  const clock = new Intl.DateTimeFormat(locale, {
    // Under a month's heading the time alone doesn't say which day.
    ...(groupBy === "month" ? { day: "numeric", month: "short" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: zone,
  });

  const dated = touches
    .map((touch) => ({ touch, instant: instantOf(touch.occurredAt) }))
    // Newest first; those with no date last, in the order given.
    .sort((a, b) => {
      if (!a.instant || !b.instant) return Number(!a.instant) - Number(!b.instant);
      return b.instant.getTime() - a.instant.getTime();
    });

  const groups: CandidateActivityGroup[] = [];
  const byPeriod = new Map<string, CandidateActivityItem[]>();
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
      subtitle: touch.detail || undefined,
      timestamp: instant ? <time dateTime={instant.toISOString()}>{clock.format(instant)}</time> : undefined,
      body: touch.body,
      actions: touch.actions,
      attributes: { "data-channel": touch.channel, "data-direction": touch.direction },
    });
  }
  for (const group of groups) group.count = group.items.length;

  const labelled = rest["aria-label"] != null || rest["aria-labelledby"] != null;

  return (
    <Stack
      data-slot="record-touch-timeline"
      data-group-by={groupBy}
      gap="none"
      {...rest}
      role={role ?? (labelled ? "region" : undefined)}
    >
      <CandidateActivityTimeline
        groups={groups}
        loading={loading}
        empty={empty}
        spacing={spacing}
        labels={timelineLabels}
      />
    </Stack>
  );
}
