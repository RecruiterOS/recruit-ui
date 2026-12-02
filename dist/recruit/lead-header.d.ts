import * as react from 'react';
import { ReactNode, ElementType, HTMLAttributes } from 'react';

/** One way to reach a client contact, with the link and the text the host built for it. */
interface LeadContactChannel {
    /** What the channel is, such as `profile`, `email` or `phone`. Marks its row `data-channel`. */
    kind: string;
    /** The channel's name, such as "Profile", "Email" or "Phone". It names the row's link and Copy. */
    label: string;
    /** What the row shows, such as the address or the number. Defaults to `label`. */
    value?: ReactNode;
    /** Opens the channel: a `mailto:` or `tel:` link, or a web address. Without it the row is plain text. */
    href?: string;
    /** What Copy puts on the clipboard, such as the bare address. Without it the row has no Copy. */
    copyText?: string;
    /** The glyph, as a component such as a lucide icon. */
    icon: ElementType;
    /** Opens in a new tab. Defaults to true for an `http(s)` link and false otherwise. */
    external?: boolean;
}
/** Host-owned wording for the contact channels. */
interface LeadContactChannelsLabels {
    /** The list's accessible name. */
    group: string;
    /** Copy's accessible name and tooltip, from the channel's label. */
    copy: (label: string) => string;
    /** Announced once a channel is on the clipboard. */
    copied: (label: string) => string;
    /** Announced when the browser refuses the clipboard. */
    copyFailed: (label: string) => string;
}
interface LeadContactChannelsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The channels, in order. Leave out any the host has no address for. */
    channels: readonly LeadContactChannel[];
    labels?: Partial<LeadContactChannelsLabels>;
}
/**
 * The ways to reach a client contact (an external profile, email, phone) as
 * a list, one channel a row: its glyph, the address as a link that opens it,
 * and Copy, which puts the host's `copyText` on the clipboard and says so to
 * a screen reader. A row without `href` is text; one without `copyText` has
 * no Copy. The host builds every link and string, so the package knows no
 * address scheme or network; a web link opens in a new tab.
 *
 * Every link and Copy is at least 44px square on a coarse pointer (a
 * touchscreen), and their clicks never reach a surrounding clickable card.
 * The root is a list marked `data-slot="lead-contact-channels"`; each row
 * is marked `data-channel` with the channel's `kind`. With no channels it
 * renders nothing.
 */
declare function LeadContactChannels({ channels, labels, ...props }: LeadContactChannelsProps): react.JSX.Element | null;
/** The hiring contact a lead header shows. */
interface LeadHeaderContact {
    name: ReactNode;
    /** Their title, under the name. */
    title?: ReactNode;
    /** Their photo or initials, such as the kit's PersonAvatar at 40px. */
    avatar?: ReactNode;
}
/** Host-owned wording for the lead header's fixed parts. */
interface LeadHeaderLabels {
    /** The job post link's text. */
    jobPost: ReactNode;
    /** Over the hiring contact. */
    contact: ReactNode;
    channels: Partial<LeadContactChannelsLabels>;
}
interface LeadHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The company, the header's heading. */
    company: ReactNode;
    /** The company's logo or a small avatar, before its name. Sized by the host; 40px reads best. */
    logo?: ReactNode;
    /** The open role the lead is hiring for. */
    jobTitle?: ReactNode;
    /** The job post, opened in a new tab from a link after the role. */
    jobPostUrl?: string;
    /** A quieter line under the role, such as where the lead came from and when. */
    source?: ReactNode;
    /** Beside the company, such as the stage or the decision as badges. */
    status?: ReactNode;
    /**
     * Marks a lead nobody may contact, in the host's words, such as "Do not
     * contact": a destructive badge beside the company. The channels still
     * show, so the host can leave them out where it means nobody reaches out.
     */
    restriction?: ReactNode;
    /** The hiring contact. */
    contact?: LeadHeaderContact;
    /** How to reach the hiring contact, as a `LeadContactChannels` list under them. */
    channels?: readonly LeadContactChannel[];
    /** Controls at the header's end, such as `LeadMoveToClient` and a close button. */
    actions?: ReactNode;
    /**
     * The company heading's level, 2 by default, to fit the page's outline.
     * It keeps the same size at every level.
     */
    titleLevel?: 1 | 2 | 3 | 4;
    labels?: Partial<LeadHeaderLabels>;
}
/**
 * The top of a lead's detail view: the company as its heading, with the
 * host's status badges and any restriction beside it, the role it is hiring
 * for with a link to the job post, where the lead came from, and the hiring
 * contact (their face, name and title) with the ways to reach them, each
 * copyable or openable (`LeadContactChannels`). The host's actions sit at
 * the end of the company's line.
 *
 * Every part but the company is optional and shows only when given. The
 * root is a `header` marked `data-slot="lead-header"`, with
 * `data-restricted` on a restricted lead; the contact block is marked
 * `data-slot="lead-header-contact"`.
 */
declare function LeadHeader({ company, logo, jobTitle, jobPostUrl, source, status, restriction, contact, channels, actions, titleLevel, labels, ...props }: LeadHeaderProps): react.JSX.Element;

export { type LeadContactChannel, LeadContactChannels, type LeadContactChannelsLabels, type LeadContactChannelsProps, LeadHeader, type LeadHeaderContact, type LeadHeaderLabels, type LeadHeaderProps };
