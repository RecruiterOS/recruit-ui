import * as react from 'react';
import { Key, ReactNode, HTMLAttributes } from 'react';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';

/** How a background job's last run went, or that it has never run. */
type AutomationRunStatus = "succeeded" | "failed" | "running" | "never";
/** One background job, already worded by the host. */
interface AutomationStatusItem {
    id: Key;
    /** The job's name. */
    name: ReactNode;
    /** What it does, in a line. */
    description?: ReactNode;
    /** Whether it is set up to run. */
    installed: boolean;
    /** How often it runs, such as "Every hour". */
    schedule?: ReactNode;
    /** When it last ran, already formatted. Leave it out for a job that has never run. */
    lastRunAt?: ReactNode;
    /** How its last run went. Defaults to `succeeded` with a `lastRunAt`, `never` without one. */
    lastRunStatus?: AutomationRunStatus;
    /** The last line its run logged, as written. Shown in a monospaced line, cut to one line. */
    lastLog?: string;
    /** A control at the row's end, such as the host's Install or Run now. */
    action?: ReactNode;
}
/** Host-owned wording for the automations list's fixed parts. */
interface AutomationStatusListLabels {
    installed: string;
    notInstalled: string;
    /** Before when a job last ran, such as "Last ran". */
    lastRun: ReactNode;
    /** How its last run went, beside when, and read by a screen reader. */
    status: Record<AutomationRunStatus, string>;
    /** Read before the last log line by a screen reader. */
    lastLog: string;
}
type AutomationStatusListLabelOverrides = Partial<Omit<AutomationStatusListLabels, "status">> & {
    status?: Partial<Record<AutomationRunStatus, string>>;
};
interface AutomationStatusListProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The jobs, in the order to show them. */
    items: readonly AutomationStatusItem[];
    /** The section heading. Defaults to "Automations". */
    title?: ReactNode;
    /** Skeleton rows while there are no jobs to show yet, and no count. */
    loading?: boolean;
    /** A failed load, worded by the host, in place of the list. */
    error?: ReactNode;
    /** The blank slate's wording. Defaults to "No automations yet". */
    empty?: CandidateEmptyCopy;
    /** Beside the heading, such as the host's Refresh. */
    action?: ReactNode;
    /** The kit PanelSection's divider. Defaults to `bottom`. */
    border?: "none" | "top" | "bottom";
    labels?: AutomationStatusListLabelOverrides;
}
/**
 * The background jobs that work a pipeline, and how each is doing, as a
 * counted section: each job's name, what it does and how often, whether it
 * is installed (a kit status badge), when it last ran and how that went (a
 * glyph and a word), and the last line it logged, monospaced and cut to one
 * line with the whole line in its tooltip. A skeleton shows while the jobs
 * load, the host's error when they couldn't be, and the kit's empty state
 * when there are none.
 *
 * The host owns the jobs, their wording and every control (`action`). The
 * root is the kit PanelSection, a section named by its title and marked
 * `data-slot="automation-status-list"`; each job is a list item marked
 * `data-slot="automation-status"` with `data-installed` and its last run's
 * status in `data-run-status`.
 */
declare function AutomationStatusList({ items, title, loading, error, empty, action, border, labels, ...props }: AutomationStatusListProps): react.JSX.Element;

export { type AutomationRunStatus, type AutomationStatusItem, AutomationStatusList, type AutomationStatusListLabelOverrides, type AutomationStatusListLabels, type AutomationStatusListProps };
