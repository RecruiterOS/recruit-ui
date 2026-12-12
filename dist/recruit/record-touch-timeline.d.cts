import * as react from 'react';
import { ReactNode } from 'react';
import { CandidateActivityTimelineProps, CandidateActivityTimelineLabels } from './candidate-activity-timeline.cjs';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';
import { RecordTouchSummary, RecordTouchLabelOverrides, RecordTouchLabels } from './record-touch.cjs';
export { RecordTouchChannel, RecordTouchDirection, recordTouchChannelLabels, recordTouchChannels, recordTouchIcon, recordTouchTitle } from './record-touch.cjs';
import '@epicbagel/saas-kit/primitives/icon';
import '@epicbagel/saas-kit/primitives/timeline';

/** One message, call or meeting recorded with a person. */
interface RecordTouchItem extends RecordTouchSummary {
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
interface RecordTouchTimelineLabels extends RecordTouchLabels {
    /** The heading of the day `now` falls on, when grouping by day. */
    today: string;
    /** The heading over touches whose `occurredAt` is no date, which come last. */
    noDate: string;
}
type RecordTouchTimelineLabelOverrides = RecordTouchLabelOverrides & Partial<Pick<RecordTouchTimelineLabels, "today" | "noDate">>;
interface RecordTouchTimelineProps extends Omit<CandidateActivityTimelineProps, "groups" | "labels"> {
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
declare function RecordTouchTimeline({ touches, groupBy, loading, empty, spacing, labels, timelineLabels, locale, timeZone, now, role, ...rest }: RecordTouchTimelineProps): react.JSX.Element;

export { type RecordTouchItem, RecordTouchLabelOverrides, RecordTouchLabels, RecordTouchSummary, RecordTouchTimeline, type RecordTouchTimelineLabelOverrides, type RecordTouchTimelineLabels, type RecordTouchTimelineProps };
