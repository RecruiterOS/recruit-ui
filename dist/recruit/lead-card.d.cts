import * as react from 'react';
import { HTMLAttributes, ReactNode, Key, ElementType } from 'react';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';
import { CandidatePipelineBoardLabels } from './candidate-pipeline-board.cjs';
import { RecordNextStepProps, RecordNextStepLabelOverrides } from './record-next-step.cjs';
import '@epicbagel/saas-kit/primitives/resource-list';

/** A small count on a lead card, such as how often a link was opened. */
interface LeadCardCount {
    id: Key;
    /** The number, already formatted. */
    value: ReactNode;
    /**
     * What it counts, such as "link opens since first contact": its tooltip,
     * and read after the number by a screen reader.
     */
    label: string;
    /** A glyph before the number, as a component such as a lucide icon. */
    icon?: ElementType;
}
/** The next step a lead card shows: `RecordNextStep`'s display values. */
type LeadCardNextStep = Pick<RecordNextStepProps, "step" | "due" | "dueDateTime" | "urgency" | "icon">;
interface LeadCardProps extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "onSelect" | "title" | "children"> {
    /** The company, on the card's first line. */
    company: ReactNode;
    /** The open role it is hiring for, from its job post, under the company. */
    jobTitle?: ReactNode;
    /** The company's logo or a small avatar, before the company. Sized by the host; 32px reads best. */
    logo?: ReactNode;
    /** The hiring contact's name. */
    contact?: ReactNode;
    /** The hiring contact's title, after their name. */
    contactTitle?: ReactNode;
    /** What to do next, with how pressing it is. */
    nextStep?: LeadCardNextStep;
    /** The last thing that happened, such as "Email sent". */
    lastActivity?: ReactNode;
    /** When it happened, already formatted, such as "2h ago". */
    lastActivityAt?: ReactNode;
    /** Small counts at the card's foot, such as link opens since first contact. */
    counts?: readonly LeadCardCount[];
    /** Small badges under the contact, such as the decision or the source. */
    badges?: ReactNode;
    /**
     * Marks a lead nobody may contact, in the host's words, such as "Do not
     * contact": a destructive badge beside the company.
     */
    restriction?: ReactNode;
    /** Called when the card is activated, usually to open the lead. */
    onSelect: () => void;
    /** The next step's wording, passed to `RecordNextStep`. */
    nextStepLabels?: RecordNextStepLabelOverrides;
}
/**
 * A dense card for a lead (a company worth winning as a client) on a board
 * column, such as `CandidatePipelineBoard`'s `renderCard`: the company and
 * the role it is hiring for, the hiring contact and their title, the next
 * step with how pressing it is (`RecordNextStep`), the last thing that
 * happened and when, and small counts such as link opens. A lead nobody may
 * contact carries the host's `restriction` as a badge.
 *
 * The whole card is one button that calls `onSelect`. It holds only text,
 * so nothing inside it competes with that button: a board's move menu sits
 * beside it, not in it. Every value is a display value the host has already
 * worded and formatted. The root is the kit InteractiveCard, marked
 * `data-slot="lead-card"` with the next step's urgency in `data-urgency`
 * and `data-restricted` on a restricted lead.
 */
declare function LeadCard({ company, jobTitle, logo, contact, contactTitle, nextStep, lastActivity, lastActivityAt, counts, badges, restriction, onSelect, nextStepLabels, ...props }: LeadCardProps): react.JSX.Element;
/**
 * `CandidatePipelineBoard`'s wording for a board of leads, in place of its
 * candidate defaults: pass it as the board's `labels`, spread under any of
 * your own.
 */
declare const leadBoardLabels: Partial<CandidatePipelineBoardLabels>;
/** `CandidatePipelineBoard`'s blank slate for a board with no leads on it. */
declare const leadBoardEmpty: CandidateEmptyCopy;

export { LeadCard, type LeadCardCount, type LeadCardNextStep, type LeadCardProps, leadBoardEmpty, leadBoardLabels };
