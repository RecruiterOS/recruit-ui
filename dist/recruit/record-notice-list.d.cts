import * as react from 'react';
import { Key, ReactNode, HTMLAttributes } from 'react';

/** How serious a notice is: `info` to know, `warning` to look at, `error` where something failed. */
type RecordNoticeTone = "info" | "warning" | "error";
/** One thing background work wants the recruiter to know, already worded by the host. */
interface RecordNoticeItem {
    id: Key;
    /** Defaults to `warning`. */
    tone?: RecordNoticeTone;
    /** What happened, in a line, such as "No work email found for Alex Sample". */
    title: ReactNode;
    /** More about it, such as what was tried. */
    detail?: ReactNode;
    /** What raised it, such as the automation's name. */
    source?: ReactNode;
    /** When it was raised, already formatted. */
    timestamp?: ReactNode;
    /** A control at the row's end, such as the host's Retry or Dismiss. */
    action?: ReactNode;
}
/** Host-owned wording for the notice list. */
interface RecordNoticeListLabels {
    /** Read before each notice by a screen reader, so its tone isn't told by colour and glyph alone. */
    tone: Record<RecordNoticeTone, string>;
}
type RecordNoticeListLabelOverrides = {
    tone?: Partial<Record<RecordNoticeTone, string>>;
};
interface RecordNoticeListProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The notices, newest first or in whatever order you choose. */
    notices: readonly RecordNoticeItem[];
    /** The section heading. Defaults to "Notices". */
    title?: ReactNode;
    /** The kit PanelSection's divider. Defaults to `none`. */
    border?: "none" | "top" | "bottom";
    labels?: RecordNoticeListLabelOverrides;
}
/**
 * Problems and warnings from background work on a record (an automation
 * that couldn't find an address, a scrape that failed), as a quiet list
 * under a counted heading: each notice a muted row with a glyph for its
 * tone, a word for it a screen reader says first, what happened, more
 * about it, what raised it and when, and an optional control. It stays out
 * of the way: small type, no alert role, nothing that takes focus, and with
 * no notices it renders nothing at all.
 *
 * The host words every notice and decides which to show. The root is the
 * kit PanelSection, a section named by its title and marked
 * `data-slot="record-notice-list"`; each notice is a list item marked
 * `data-slot="record-notice"` with its tone in `data-tone`.
 */
declare function RecordNoticeList({ notices, title, border, labels, ...props }: RecordNoticeListProps): react.JSX.Element | null;

export { type RecordNoticeItem, RecordNoticeList, type RecordNoticeListLabelOverrides, type RecordNoticeListLabels, type RecordNoticeListProps, type RecordNoticeTone };
