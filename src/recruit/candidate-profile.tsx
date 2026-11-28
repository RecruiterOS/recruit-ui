import { cn } from "@epicbagel/saas-kit/lib/utils";
import { ContactHeader } from "@epicbagel/saas-kit/primitives/contact-header";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import type { HTMLAttributes, ReactNode } from "react";

import {
  CandidateCoverHeader,
  candidateCoverSeed,
  type CandidateCoverHeaderPadding,
  type CandidateCoverImageSize,
  type CandidateCoverSeed,
} from "./candidate-cover-header";

export interface CandidateProfileProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * `default` prints the card as it looks on screen. `flat` prints it without
   * its border (or a shadow a host gave it), so a printed profile reads as a
   * page rather than a card on one.
   */
  printMode?: CandidateProfilePrintMode;
}

/** How a CandidateProfile prints. */
export type CandidateProfilePrintMode = "default" | "flat";

/** Structural profile composition. Data loading and record policy stay outside. */
export function CandidateProfile({
  header,
  children,
  footer,
  printMode = "default",
  className,
  ...props
}: CandidateProfileProps) {
  return (
    <Stack
      as="article"
      data-slot="candidate-profile"
      gap="none"
      surface="card"
      radius="xl"
      overflow="hidden"
      className={cn(printMode === "flat" && "print:border-0 print:shadow-none", className)}
      {...props}
    >
      {header}
      {children}
      {footer}
    </Stack>
  );
}

export interface CandidateProfileHeaderProps
  extends HTMLAttributes<HTMLDivElement> {
  name: ReactNode;
  avatar?: ReactNode;
  /**
   * The person's own cover, as media the host owns. Left out, the kit's
   * stock banner (`CoverBanner`) is drawn in its place, in the theme's
   * colours; `null` draws no cover. A flush header (`padding="none"`) never
   * draws the stock one: it sits inside a container the host pads, where a
   * banner couldn't reach the edges.
   */
  cover?: ReactNode | null;
  /**
   * Deals the stock banner its design, the same one every time: the
   * person's id, say. Left out, the name is the seed where it is plain text.
   */
  coverSeed?: CandidateCoverSeed;
  /**
   * The cover's size, the person's own or the stock one. `compact` caps it
   * at 96px, for a card wide enough that a full 4:1 banner would dwarf it;
   * narrower than 384px it is 4:1 either way.
   */
  coverSize?: CandidateCoverImageSize;
  eyebrow?: ReactNode;
  status?: ReactNode;
  meta?: ReactNode;
  summary?: ReactNode;
  actions?: ReactNode;
  /**
   * Where `actions` sit. `name` (the default) puts them on the name line, at
   * its end, with the meta running under them. `aside` gives them a column
   * of their own beside the whole identity, top-aligned, so a control taller
   * than the name's line doesn't push the meta away from the name. Where the
   * header is too narrow to leave the identity 16rem beside them, as on a
   * phone, actions wider than one icon button go under it.
   */
  actionsPlacement?: CandidateProfileHeaderActionsPlacement;
  /**
   * `lg` (the default) pads the header like a card's. `dialog` pads it like
   * the kit's dialog header, so as a CandidateProfileDialog's `header` the
   * name starts at the body's left edge, in line with what the body holds.
   * `none` sits it flush in a container the host already pads, such as a
   * drawer body.
   */
  padding?: Extract<CandidateCoverHeaderPadding, "lg" | "dialog" | "none">;
  /**
   * The name's heading level. 1 (the default) suits a profile that is the
   * page. 2, 3 or 4 suit one inside something that already has the page's
   * h1, such as a dialog over a page or a section of one. Only the tag
   * changes: the name looks the same at every level.
   */
  titleLevel?: CandidateProfileHeaderTitleLevel;
}

/** Where a CandidateProfileHeader puts its actions. */
export type CandidateProfileHeaderActionsPlacement = "name" | "aside";

// Beside its actions the identity keeps 16rem, and the actions go under it
// where the header can't give it that: a stage select beside a name on a
// phone left the name a few characters a line, its status pushed under the
// select. One icon button (3.5rem, with the gap) stays beside it at any
// width, as it always has: narrower than 19.5rem the identity asks for all
// but that much of the row.
const ASIDE_IDENTITY = "basis-[min(16rem,calc(100%-3.5rem))]";

/** The heading level of a CandidateProfileHeader's name. */
export type CandidateProfileHeaderTitleLevel = 1 | 2 | 3 | 4;

/**
 * The person's identity: avatar, name with its status, actions and meta. At
 * level 1 it is the kit's ContactHeader, whose name is an h1. At any other
 * level it is the same composition with the name at that level: the
 * ContactHeader's rows, gaps and name type, restated from kit primitives,
 * because the kit's name takes no level.
 */
function ProfileIdentity({
  level,
  avatar,
  name,
  status,
  meta,
  actions,
}: {
  level: CandidateProfileHeaderTitleLevel;
  avatar?: ReactNode;
  name: ReactNode;
  status?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  if (level === 1) {
    return (
      <ContactHeader
        avatar={avatar}
        name={name}
        status={status}
        meta={meta}
        actions={actions}
        spacing="none"
      />
    );
  }

  return (
    <Stack direction="horizontal" gap="md" align="start">
      {avatar ? <FlexItem shrink={false}>{avatar}</FlexItem> : null}
      <FlexItem grow minWidth="zero">
        <Stack direction="horizontal" gap="compact" align="start" justify="between">
          {/* The ContactHeader name's type: the level-2 size without its
              leading-tight (restating the size drops it), so the line height
              is the size's own. */}
          <Heading level={2} as={`h${level}`} className="min-w-0 text-xl md:text-2xl">
            <span className="inline-flex min-w-0 max-w-full items-center gap-2">
              {name}
              {status}
            </span>
          </Heading>
          {/* 6px between actions and between meta items: half a step off the
              Stack scale, as the ContactHeader sets them. */}
          {actions ? (
            <Stack direction="horizontal" align="center" shrink={false} className="gap-1.5">
              {actions}
            </Stack>
          ) : null}
        </Stack>
        {meta ? (
          <Stack direction="horizontal" align="center" wrap className="mt-1.5 gap-1.5">
            {meta}
          </Stack>
        ) : null}
      </FlexItem>
    </Stack>
  );
}

export function CandidateProfileHeader({
  name,
  avatar,
  cover,
  coverSeed,
  coverSize,
  eyebrow,
  status,
  meta,
  summary,
  actions,
  actionsPlacement = "name",
  padding = "lg",
  titleLevel = 1,
  className,
  ...props
}: CandidateProfileHeaderProps) {
  const aside = actionsPlacement === "aside" && actions != null;
  const identity = (
    <ProfileIdentity
      level={titleLevel}
      avatar={avatar}
      name={name}
      status={status}
      meta={meta}
      actions={aside ? undefined : actions}
    />
  );

  return (
    <CandidateCoverHeader
      cover={cover}
      coverFallback={padding === "none" ? "none" : "stock"}
      coverSeed={candidateCoverSeed(coverSeed, name)}
      coverSize={coverSize}
      padding={padding}
      data-slot="candidate-profile-header"
      className={className}
      {...props}
    >
      <Stack gap="sm">
        {eyebrow != null ? (
          <Text variant="eyebrow">{eyebrow}</Text>
        ) : null}
        {aside ? (
          <Stack direction="horizontal" gap="sm" align="start" wrap>
            <FlexItem grow minWidth="zero" className={ASIDE_IDENTITY}>
              {identity}
            </FlexItem>
            {/* An action cluster like the kit ContactHeader's, beside the
                identity: a row that keeps its width, at the kit's nearest gap.
                Where the identity can't keep its own, it wraps under it. */}
            <Stack
              data-slot="candidate-profile-header-actions"
              direction="horizontal"
              gap="xs"
              align="center"
              shrink={false}
            >
              {actions}
            </Stack>
          </Stack>
        ) : (
          identity
        )}
        {summary != null ? (
          <Text variant="muted" size="sm">
            {summary}
          </Text>
        ) : null}
      </Stack>
    </CandidateCoverHeader>
  );
}

export interface CandidateProfileBodyProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  divided?: boolean;
}

export function CandidateProfileBody({
  children,
  divided = false,
  className,
  ...props
}: CandidateProfileBodyProps) {
  return (
    <PanelSection
      as="div"
      data-slot="candidate-profile-body"
      border="top"
      className={cn(divided && "divide-y", className)}
      {...props}
    >
      {children}
    </PanelSection>
  );
}

export interface CandidateProfileFooterProps
  extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Where the row's content sits along it. `start` by default. */
  justify?: CandidateProfileFooterJustify;
  /**
   * The kit PanelSection's padding: `default` (26px) for a row of actions,
   * `compact` for a single line such as a credit.
   */
  padding?: CandidateProfileFooterPadding;
  /** `hidden` leaves the footer off a printed profile. */
  printVisibility?: CandidateProfileFooterPrintVisibility;
}

/** Where a CandidateProfileFooter puts its content along the row. */
export type CandidateProfileFooterJustify = "start" | "center" | "end" | "between";
/** The space inside a CandidateProfileFooter. */
export type CandidateProfileFooterPadding = "default" | "compact";
/** Whether a CandidateProfileFooter prints. */
export type CandidateProfileFooterPrintVisibility = "visible" | "hidden";

// `start` is a flex row's own default, so it adds nothing.
const FOOTER_JUSTIFY: Record<CandidateProfileFooterJustify, string> = {
  start: "",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

export function CandidateProfileFooter({
  children,
  justify = "start",
  padding = "default",
  printVisibility = "visible",
  className,
  ...props
}: CandidateProfileFooterProps) {
  return (
    <PanelSection
      as="footer"
      data-slot="candidate-profile-footer"
      border="top"
      layout="row"
      gap="sm"
      padding={padding}
      className={cn(
        FOOTER_JUSTIFY[justify],
        printVisibility === "hidden" && "print:hidden",
        className,
      )}
      {...props}
    >
      {children}
    </PanelSection>
  );
}
