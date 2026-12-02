"use client";

import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon, type IconProps } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { useId, type ElementType, type HTMLAttributes, type Key, type ReactNode } from "react";

/** How serious a notice is: `info` to know, `warning` to look at, `error` where something failed. */
export type RecordNoticeTone = "info" | "warning" | "error";

/** One thing background work wants the recruiter to know, already worded by the host. */
export interface RecordNoticeItem {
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
export interface RecordNoticeListLabels {
  /** Read before each notice by a screen reader, so its tone isn't told by colour and glyph alone. */
  tone: Record<RecordNoticeTone, string>;
}

export type RecordNoticeListLabelOverrides = {
  tone?: Partial<Record<RecordNoticeTone, string>>;
};

const DEFAULT_TONE_WORDS: Record<RecordNoticeTone, string> = {
  info: "Note",
  warning: "Warning",
  error: "Problem",
};

const GLYPHS: Record<RecordNoticeTone, ElementType> = {
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
};

const GLYPH_TONES: Record<RecordNoticeTone, IconProps["tone"]> = {
  info: "muted",
  warning: "warning",
  error: "destructive",
};

export interface RecordNoticeListProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The notices, newest first or in whatever order you choose. */
  notices: readonly RecordNoticeItem[];
  /** The section heading. Defaults to "Notices". */
  title?: ReactNode;
  /** The kit PanelSection's divider. Defaults to `none`. */
  border?: "none" | "top" | "bottom";
  labels?: RecordNoticeListLabelOverrides;
}

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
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
export function RecordNoticeList({
  notices,
  title = "Notices",
  border = "none",
  labels,
  ...props
}: RecordNoticeListProps) {
  const titleId = useId();
  if (notices.length === 0) return null;
  const words = { ...DEFAULT_TONE_WORDS, ...labels?.tone };

  return (
    <PanelSection data-slot="record-notice-list" aria-labelledby={titleId} border={border} {...props}>
      <SectionHeader id={titleId} label={title} count={notices.length} />
      <Stack as="ul" gap="xs">
        {notices.map((notice) => {
          const tone = notice.tone ?? "warning";
          const hasMeta = shown(notice.source) || shown(notice.timestamp);
          return (
            <Stack
              key={notice.id}
              as="li"
              data-slot="record-notice"
              data-tone={tone}
              direction="horizontal"
              gap="sm"
              align="start"
              surface="muted"
              radius="md"
              padding="sm"
              textSize="xs"
            >
              <Icon icon={GLYPHS[tone]} size="sm" tone={GLYPH_TONES[tone]} align="start" />
              <FlexItem grow minWidth="zero">
                <Text as="p" variant="inherit" weight="medium">
                  <span className="sr-only">{`${words[tone]}: `}</span>
                  {notice.title}
                </Text>
                {shown(notice.detail) ? (
                  <Text as="p" variant="inherit" tone="muted" marginTop="tight">
                    {notice.detail}
                  </Text>
                ) : null}
                {hasMeta ? (
                  <Text as="p" variant="inherit" tone="muted" marginTop="tight">
                    {notice.source}
                    {shown(notice.source) && shown(notice.timestamp) ? <span aria-hidden> · </span> : null}
                    {notice.timestamp}
                  </Text>
                ) : null}
              </FlexItem>
              {shown(notice.action) ? (
                <Stack direction="horizontal" align="center" shrink={false}>
                  {notice.action}
                </Stack>
              ) : null}
            </Stack>
          );
        })}
      </Stack>
    </PanelSection>
  );
}
