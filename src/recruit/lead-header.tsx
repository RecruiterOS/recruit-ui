"use client";

import { Anchor } from "@epicbagel/saas-kit/primitives/anchor";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { CopyButton } from "@epicbagel/saas-kit/primitives/copy-button";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Ban, ExternalLink } from "lucide-react";
import { useState, type ElementType, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/** One way to reach a client contact, with the link and the text the host built for it. */
export interface LeadContactChannel {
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
export interface LeadContactChannelsLabels {
  /** The list's accessible name. */
  group: string;
  /** Copy's accessible name and tooltip, from the channel's label. */
  copy: (label: string) => string;
  /** Announced once a channel is on the clipboard. */
  copied: (label: string) => string;
  /** Announced when the browser refuses the clipboard. */
  copyFailed: (label: string) => string;
}

const CHANNEL_LABELS: LeadContactChannelsLabels = {
  group: "Contact",
  copy: (label) => `Copy ${label}`,
  copied: (label) => `Copied ${label}`,
  copyFailed: (label) => `Couldn't copy ${label}. Select it to copy it by hand.`,
};

export interface LeadContactChannelsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The channels, in order. Leave out any the host has no address for. */
  channels: readonly LeadContactChannel[];
  labels?: Partial<LeadContactChannelsLabels>;
}

const isWebLink = (href: string) => /^https?:\/\//i.test(href);

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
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
export function LeadContactChannels({ channels, labels, ...props }: LeadContactChannelsProps) {
  const text = { ...CHANNEL_LABELS, ...labels };
  // What the last Copy did, said once. A new object each time, so the same
  // words are said again when the same channel is copied again.
  const [said, setSaid] = useState<{ words: string; count: number } | null>(null);
  if (channels.length === 0) return null;

  return (
    <Stack data-slot="lead-contact-channels" gap="none" {...props}>
      <Stack as="ul" aria-label={text.group} gap="xs">
        {channels.map((channel, index) => {
          const external = channel.external ?? (channel.href ? isWebLink(channel.href) : false);
          const value = shown(channel.value) ? channel.value : channel.label;
          return (
            <Stack
              as="li"
              // Two channels can share a kind (two phone numbers), so the position keys them.
              key={`${index}:${channel.kind}`}
              data-channel={channel.kind}
              direction="horizontal"
              gap="sm"
              align="center"
              minWidth="zero"
            >
              <Icon icon={channel.icon} size="sm" tone="muted" />
              <FlexItem grow minWidth="zero">
                {channel.href ? (
                  <Anchor
                    href={channel.href}
                    variant="text"
                    size="sm"
                    display="inline-flex"
                    title={channel.label}
                    className={`max-w-full items-center ${COARSE_POINTER_TOUCH_TARGET}`}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={(event: MouseEvent<HTMLAnchorElement>) => event.stopPropagation()}
                  >
                    <span className="sr-only">{`${channel.label}: `}</span>
                    <Text as="span" variant="inherit" truncate minWidth="zero">
                      {value}
                    </Text>
                  </Anchor>
                ) : (
                  <Text as="span" display="block" size="sm" truncate>
                    <span className="sr-only">{`${channel.label}: `}</span>
                    {value}
                  </Text>
                )}
              </FlexItem>
              {channel.copyText ? (
                <CopyButton
                  text={channel.copyText}
                  size="icon-sm"
                  variant="ghost"
                  shrink
                  aria-label={text.copy(channel.label)}
                  title={text.copy(channel.label)}
                  className={COARSE_POINTER_TOUCH_TARGET}
                  onCopied={(success) =>
                    setSaid((current) => ({
                      words: success ? text.copied(channel.label) : text.copyFailed(channel.label),
                      count: (current?.count ?? 0) + 1,
                    }))
                  }
                />
              ) : null}
            </Stack>
          );
        })}
      </Stack>
      <span role="status" className="sr-only">
        {said ? <span key={said.count}>{said.words}</span> : null}
      </span>
    </Stack>
  );
}

/** The hiring contact a lead header shows. */
export interface LeadHeaderContact {
  name: ReactNode;
  /** Their title, under the name. */
  title?: ReactNode;
  /** Their photo or initials, such as the kit's PersonAvatar at 40px. */
  avatar?: ReactNode;
}

/** Host-owned wording for the lead header's fixed parts. */
export interface LeadHeaderLabels {
  /** The job post link's text. */
  jobPost: ReactNode;
  /** Over the hiring contact. */
  contact: ReactNode;
  channels: Partial<LeadContactChannelsLabels>;
}

const HEADER_LABELS: LeadHeaderLabels = {
  jobPost: "Job post",
  contact: "Hiring contact",
  channels: {},
};

export interface LeadHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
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
export function LeadHeader({
  company,
  logo,
  jobTitle,
  jobPostUrl,
  source,
  status,
  restriction,
  contact,
  channels = [],
  actions,
  titleLevel = 2,
  labels,
  ...props
}: LeadHeaderProps) {
  const text = { ...HEADER_LABELS, ...labels };
  const restricted = shown(restriction);
  const hasRole = shown(jobTitle) || Boolean(jobPostUrl);

  return (
    <Stack
      as="header"
      data-slot="lead-header"
      data-restricted={restricted || undefined}
      gap="md"
      {...props}
    >
      <Stack direction="horizontal" gap="md" align="start">
        {logo}
        <FlexItem grow minWidth="zero">
          <Stack direction="horizontal" gap="sm" align="center" wrap>
            <Heading level={3} as={`h${titleLevel}`}>
              {company}
            </Heading>
            {status}
            {restricted ? (
              <Badge as="span" variant="destructive" size="compact" gap="xs">
                <Icon icon={Ban} size="xs" />
                {restriction}
              </Badge>
            ) : null}
          </Stack>
          {hasRole ? (
            <Stack direction="horizontal" gap="sm" align="center" wrap marginTop="xs">
              {shown(jobTitle) ? (
                <Text as="span" size="sm">
                  {jobTitle}
                </Text>
              ) : null}
              {jobPostUrl ? (
                <Anchor
                  href={jobPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="text"
                  size="sm"
                  display="inline-flex"
                  className={`items-center gap-1 ${COARSE_POINTER_TOUCH_TARGET}`}
                >
                  {text.jobPost}
                  <Icon icon={ExternalLink} size="xs" />
                </Anchor>
              ) : null}
            </Stack>
          ) : null}
          {shown(source) ? (
            <Text size="xs" tone="muted" marginTop="xs">
              {source}
            </Text>
          ) : null}
        </FlexItem>
        {shown(actions) ? (
          <Stack direction="horizontal" gap="sm" align="center" shrink={false}>
            {actions}
          </Stack>
        ) : null}
      </Stack>
      {contact ? (
        <Stack data-slot="lead-header-contact" gap="sm" surface="muted" radius="lg" padding="compact">
          <Text as="p" variant="eyebrow">
            {text.contact}
          </Text>
          <Stack direction="horizontal" gap="compact" align="start">
            {contact.avatar}
            <FlexItem grow minWidth="zero">
              <Text weight="medium">{contact.name}</Text>
              {shown(contact.title) ? (
                <Text size="sm" tone="muted">
                  {contact.title}
                </Text>
              ) : null}
              {channels.length > 0 ? (
                <LeadContactChannels channels={channels} labels={text.channels} className="mt-2" />
              ) : null}
            </FlexItem>
          </Stack>
        </Stack>
      ) : channels.length > 0 ? (
        <LeadContactChannels channels={channels} labels={text.channels} />
      ) : null}
    </Stack>
  );
}
