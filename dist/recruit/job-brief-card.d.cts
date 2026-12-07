import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';
import { JobBriefVersion, JobBriefRuleKind, JobBriefRuleLabels } from './job-brief-view.cjs';
export { JobBriefChange, JobBriefChangeKind, JobBriefChangeLabels, JobBriefChangeValue, JobBriefCompanyOverview, JobBriefContent, JobBriefInterviewStep, JobBriefLabels, JobBriefPersona, JobBriefRoleDetails, JobBriefTitleStyle, JobBriefVersionLabels, JobBriefView, JobBriefViewFact, JobBriefViewOptions, JobBriefViewSection, formatJobBriefSalary, groupJobBriefChanges, jobBriefChangeLabels, jobBriefChangeText, jobBriefLabels, jobBriefSummary, jobBriefTitle, jobBriefVersionLabel, jobBriefVersionLabels, jobBriefVersionParts, jobBriefView } from './job-brief-view.cjs';

/**
 * How a JobBriefCard sits. `collapsible` is a card whose whole body folds
 * under its title, for a section of a page. `preview` is a quiet card for a
 * message in a conversation: it shows the start of the brief and opens the
 * rest in place, and can close down to a one-line strip.
 */
type JobBriefCardPresentation = "collapsible" | "preview";
/** One labelled fact about a role, such as its location or salary, worded by the host. */
interface JobBriefFact {
    /** Stable key for the row. */
    id: string;
    label: ReactNode;
    value: ReactNode;
}
/**
 * A titled part of the brief after the three lists, such as the role's
 * details, who it sells to, or the interview process. It holds facts, items,
 * or both; a section with neither isn't drawn.
 */
interface JobBriefSection {
    /** Stable key for the section. */
    id: string;
    /** The section's heading, such as "Role details". */
    title: ReactNode;
    /** Labelled facts, drawn as a divided list. */
    facts?: readonly JobBriefFact[];
    /** Entries drawn as a bulleted list, or a numbered one with `ordered`. */
    items?: readonly ReactNode[];
    /** Number the items, such as for the steps of an interview process. */
    ordered?: boolean;
    /**
     * How many items show before the rest fold under a toggle that says how
     * many more there are ("Show 7 more"), so a long list, such as dozens of
     * target companies, stays short. All show without it.
     */
    previewCount?: number;
}
/**
 * Host-owned wording for a JobBriefCard's states and toggle. The lists' names
 * are the brief's wording, not the host's: they come in `ruleLabels`.
 */
interface JobBriefCardLabels {
    /** The notice over a brief that is still being read from a document. */
    processing: ReactNode;
    /** The in-progress blank slate's title, while nothing has been read yet. */
    processingTitle: string;
    /** The in-progress blank slate's description, under its title. */
    processingDescription: string;
    /**
     * The preview's toggle while part of the brief is hidden. It receives how
     * many facts, list entries and section rows are hidden (zero when only the
     * editing controls are).
     */
    showMore: (hidden: number) => ReactNode;
    /** The preview's toggle while the whole brief is shown. */
    showLess: ReactNode;
    /** The word that opens the preview's eyebrow, before its version: "Brief". */
    brief: ReactNode;
    /** After a preview's list, how many of its entries the full brief still holds: "+14 more". */
    listMore: (hidden: number) => ReactNode;
    /** The strip's action, which opens the card: "View brief". */
    viewBrief: ReactNode;
    /** The card's action that closes it down to its strip again: "Hide". */
    hideBrief: ReactNode;
    /** A long section's toggle while some of its items are folded, by how many: "Show 7 more". */
    sectionMore: (hidden: number) => ReactNode;
    /** A long section's toggle while all its items show. */
    sectionLess: ReactNode;
}
interface JobBriefCardProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** `collapsible` (the default) for a page, `preview` for a message. */
    presentation?: JobBriefCardPresentation;
    /**
     * The brief's title, such as `jobBriefView`'s. With the status, it names the
     * section. Defaults to "Job brief".
     */
    title?: ReactNode;
    /**
     * `preview` only: leave the title out of sight, for a card under a page or
     * a thread whose own header already names the role. It is still the
     * section's heading and still names the section, for a screen reader.
     */
    hideTitle?: boolean;
    /**
     * `preview` only: the brief in one line, shown while the card is closed
     * down to its strip, such as `jobBriefView`'s (location, how many
     * must-haves, salary). One line: it is cut short with an ellipsis.
     */
    summary?: ReactNode;
    /**
     * `preview` only: whether the card is closed down to its strip, one row
     * holding the eyebrow, the `summary` and "View brief", which opens the
     * card. Given this, `defaultCollapsed` or `onCollapsedChange`, the open
     * card also offers "Hide", which closes it down again; without any of
     * them the card never closes down.
     */
    collapsed?: boolean;
    /** Whether the card starts as its strip when `collapsed` is left to it, such as `jobBriefView`'s for an earlier brief. */
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /**
     * The title's heading level: 2 (the default), or 3 or 4 where the card sits
     * deeper in the page's outline. Only the tags change, never the look. In
     * `preview` the title is a heading at this level and the lists' and
     * sections' headings sit one level below it. In `collapsible` the title is
     * the kit CollapsibleSection's trigger, which can't hold a heading, so the
     * lists' and sections' headings take this level themselves and the outline
     * skips none.
     */
    titleLevel?: 2 | 3 | 4;
    /**
     * At the title's end, such as an "Updated" badge, in the same place in both
     * presentations, after the `version`. It keeps its width: on a narrow
     * screen the title wraps rather than the status. It names the section with
     * the title ("… Updated"), so briefs stay apart in a screen reader's list
     * of regions. In `collapsible` it sits inside the trigger button, so pass
     * phrasing content (a Badge rendered `as="span"`).
     */
    status?: ReactNode;
    /**
     * Which version of the brief this is. In `preview` it follows "Brief" in
     * the eyebrow, its number in the primary and its mark ("Current",
     * "Earlier") quiet, with any `secondaryLabel` after it. In `collapsible`
     * it is drawn at the title's end before any
     * `status`, as the kit StatusBadge: `jobBriefVersionLabel`'s wording ("v3 ·
     * Current" or "v2 · Earlier", or the version's own `label`), in the success
     * tone on the version in force now and the neutral tone on an earlier one,
     * then any `secondaryLabel` in a second, neutral badge. Like the status, it
     * names the section with the title ("… v3 · Current"), so each version
     * stays apart from the others.
     */
    version?: JobBriefVersion;
    /** What the role is, in a sentence or two. Clamped to two lines in a closed preview. */
    description?: ReactNode;
    /** Headline facts after the description, such as location, salary and on-target earnings. */
    facts?: readonly JobBriefFact[];
    mustHaves?: readonly string[];
    niceToHaves?: readonly string[];
    redFlags?: readonly string[];
    /**
     * Which lists show, in order. Defaults to all three. Whether a page shows
     * its red flags is the host's call: leave `redFlags` out of `rules` where
     * they mustn't be seen.
     */
    rules?: readonly JobBriefRuleKind[];
    /**
     * Given, the lists are editable in place: each add, edit or remove hands
     * the whole new list to the host, with which list it is. The lists stay
     * controlled: they show the host's arrays. If the callback returns a
     * promise, the list shows what it sent, marked busy, until the promise
     * settles, then the host's arrays again, so a save that fails reverts and
     * the host says why. Resolve once the arrays reflect the save.
     */
    onRulesChange?: (kind: JobBriefRuleKind, items: string[]) => void | PromiseLike<unknown>;
    /** Titled parts after the lists, in order, such as role details, buyers, interview steps and the company. */
    sections?: readonly JobBriefSection[];
    /**
     * Last, such as example candidates or an action. In `collapsible` it folds
     * with the body; in `preview` it shows in both states, under the toggle.
     */
    footer?: ReactNode;
    /**
     * The brief is still being read from a document. With nothing to show and
     * nothing to edit yet, an in-progress blank slate stands in for the body;
     * otherwise a notice sits above it, so an editable brief keeps its lists
     * and add fields however long the reading takes.
     */
    processing?: boolean;
    /** Skeleton rows in place of a body that has nothing to show yet. */
    loading?: boolean;
    /** Whether the body is open: the collapsible's body, or the preview's full brief. */
    open?: boolean;
    /** Whether the body starts open when `open` is left to the card. Defaults to false. */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /**
     * In a closed preview, how many facts and how many entries of the first
     * shown list with any show. Defaults to 3; 0 leaves the title, the
     * description and the toggle.
     */
    previewCount?: number;
    /**
     * The blank slate's wording when there is nothing to show and nothing to
     * edit. Defaults to "No brief yet".
     */
    empty?: CandidateEmptyCopy;
    /**
     * The lists' names and what one entry of each is called in their controls
     * ("Add must-have…", "Remove must-have"), such as `jobBriefView`'s. Defaults
     * to `jobBriefLabels`' wording.
     */
    ruleLabels?: Partial<JobBriefRuleLabels>;
    labels?: Partial<JobBriefCardLabels>;
}
/**
 * A job brief: what the role is, its headline facts, the must-have,
 * nice-to-have and red-flag lists, then titled sections such as role details
 * or the interview process, and a footer slot. Every value enters as a
 * display value or a slot, worded by the host; `jobBriefView` maps a brief's
 * fields onto them, so one brief reads the same in every host.
 *
 * Two presentations hold the same brief and name their section the same
 * way. `collapsible` is a kit Card holding a CollapsibleSection, for a page:
 * the title row (the title in the card-title type, the version and status
 * at its end) is the trigger and the whole body folds under it.
 *
 * `preview` is a quiet kit Card, for a message. It opens on a mono eyebrow
 * ("Brief · v3 · Current") with its toggle at the end, then the title as a
 * heading (`hideTitle` keeps it for a screen reader only). Closed, it shows
 * the description (two lines) and, under a rule, the first `previewCount`
 * facts and entries of the first shown list that has any, as labelled rows:
 * the list on the kit prose list's square bullets, and after it how many
 * more the brief holds ("+14 more"). The toggle ("Full brief") opens the
 * whole brief in place; with nothing hidden, the full brief shows and no
 * toggle does. Given `collapsed`, `defaultCollapsed` or `onCollapsedChange`
 * it can also close down to a strip: one row, all of it one control, holding
 * the eyebrow, the brief in one line (`summary`) and "View brief", which
 * opens the card; the open card then offers "Hide". Focus follows each way.
 * A section with a `previewCount` shows that many items and folds the rest
 * under its own toggle, which counts them ("Show 7 more"), in both
 * presentations, so a long list such as dozens of target companies stays
 * short.
 *
 * Given `onRulesChange`, the lists are editable in place, and saving stays
 * with the host. A read-only empty list draws nothing; an editable one keeps
 * the kit's "None set" and its add field, also while `processing`, under the
 * notice. A read-only brief with nothing to show is the kit's empty state,
 * or an in-progress one while `processing`; while `loading`, skeleton rows.
 *
 * Given a `version`, the page section's badges lead the status: "v3 ·
 * Current" in the success tone, or "v2 · Earlier" in the neutral one
 * (`jobBriefVersionLabel`), and any second label beside it, neutral. The
 * preview says the same in its eyebrow, in words (`jobBriefVersionParts`).
 *
 * The root is a `section` named by the title, the version and the status
 * together, and marked `data-slot="job-brief-card"`, with
 * `data-presentation` (a preview also says its `data-state`: `collapsed`,
 * `card` or `full`); the version is marked
 * `data-slot="job-brief-version"` with `data-current`, each list's wrapper
 * `data-slot="job-brief-rule-list"` with its `data-kind`, each section
 * `data-slot="job-brief-section"`, and the skeleton
 * `data-slot="job-brief-loading"`. The kit Card and badges inside keep their
 * own.
 */
declare function JobBriefCard({ presentation, title, titleLevel, status, version, description, facts, mustHaves, niceToHaves, redFlags, rules, onRulesChange, sections, footer, processing, loading, open, defaultOpen, onOpenChange, previewCount, hideTitle, summary, collapsed, defaultCollapsed, onCollapsedChange, empty, ruleLabels, labels, ...props }: JobBriefCardProps): react.JSX.Element;

export { JobBriefCard, type JobBriefCardLabels, type JobBriefCardPresentation, type JobBriefCardProps, type JobBriefFact, JobBriefRuleKind, JobBriefRuleLabels, type JobBriefSection, JobBriefVersion };
