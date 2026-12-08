"use client";

import { cn } from "@epicbagel/saas-kit/lib/utils";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Inset } from "@epicbagel/saas-kit/primitives/inset";
import { InteractiveCard } from "@epicbagel/saas-kit/primitives/interactive-card";
import { List, ListItem } from "@epicbagel/saas-kit/primitives/list";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useIsMobile } from "@epicbagel/saas-kit/hooks/use-mobile";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type Key,
  type ReactNode,
  type RefObject,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";

import {
  CandidateCoverHeader,
  candidateCoverSeed,
  type CandidateCoverSeed,
} from "./candidate-cover-header";
import type { CandidateShortlistProgress } from "./candidate-shortlist-card";

// A layout effect in the browser; nothing on a server, where there is nothing to scroll or focus.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How far a finger must travel sideways, in CSS pixels, for a swipe to count. */
export const SHORTLIST_SWIPE_DISTANCE = 60;
/** A swipe moves at least this many times further sideways than up or down. */
const SWIPE_HORIZONTAL_RATIO = 2;
/** A slower drag is reading, not swiping. */
const SWIPE_MAX_MS = 800;
/** A touch that starts on one of these is the control's, never a swipe. */
const SWIPE_IGNORED =
  'a, button, input, textarea, select, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="slider"], [contenteditable=""], [contenteditable="true"], [data-no-swipe]';
/** Anything modal on top: the swipe is never theirs. */
const OPEN_DIALOG = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]';

interface SwipeStart {
  x: number;
  y: number;
  at: number;
}

/**
 * Touch handlers that turn a clear sideways swipe on `area` into next
 * (swiping left) or previous (swiping right). Only a single finger counts, it
 * must travel `SHORTLIST_SWIPE_DISTANCE` and mostly sideways within a short
 * time, and nothing happens while the page is zoomed, text is selected, a
 * dialog is open, or when the touch starts on a control or outside the area
 * (a portalled dialog's touches reach React's handlers too). Vertical
 * scrolling is the browser's, untouched.
 */
function useSwipeNavigation(
  area: RefObject<HTMLElement | null>,
  { enabled, onNext, onPrevious }: { enabled: boolean; onNext?: () => void; onPrevious?: () => void },
) {
  const start = useRef<SwipeStart | null>(null);
  if (!enabled) return {};
  return {
    onTouchStart(event: TouchEvent<HTMLElement>) {
      const target = event.target as Element | null;
      const touch = event.touches[0];
      start.current = null;
      if (event.touches.length !== 1 || !touch || !target) return;
      if (!area.current?.contains(target) || target.closest(SWIPE_IGNORED)) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if ((window.visualViewport?.scale ?? 1) > 1) return;
      start.current = { x: touch.clientX, y: touch.clientY, at: Date.now() };
    },
    onTouchEnd(event: TouchEvent<HTMLElement>) {
      const from = start.current;
      start.current = null;
      const touch = event.changedTouches[0];
      if (!from || !touch || event.touches.length > 0) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < SHORTLIST_SWIPE_DISTANCE || Math.abs(dx) < SWIPE_HORIZONTAL_RATIO * Math.abs(dy)) return;
      if (Date.now() - from.at > SWIPE_MAX_MS) return;
      if (window.getSelection()?.toString()) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if (dx < 0) onNext?.();
      else onPrevious?.();
    },
    onTouchCancel() {
      start.current = null;
    },
  };
}

/**
 * Where a review's header draws its actions: the element, `null` until the
 * header has drawn, or `undefined` outside any review.
 */
const ReviewActionsOutlet = createContext<HTMLElement | null | undefined>(undefined);

export interface CandidateShortlistReviewActionsProps {
  /** The controls, in order, such as a CandidateDecisionBar. */
  children?: ReactNode;
}

/**
 * Puts its children in the header of the CandidateShortlistReview it is drawn
 * inside, from anywhere under it: the chosen person's Yes and No, kept at the
 * top while their card scrolls. The host draws it where the controls' state
 * lives (beside the person's card, not inside a clickable one: a click on a
 * control still travels up through where it was drawn). Outside a review the
 * children are drawn in place.
 */
export function CandidateShortlistReviewActions({ children }: CandidateShortlistReviewActionsProps) {
  const outlet = useContext(ReviewActionsOutlet);
  if (outlet === undefined) return <>{children}</>;
  return outlet ? createPortal(children, outlet) : null;
}

/** The words on a CandidateShortlistReview's header. */
export interface CandidateShortlistReviewLabels {
  /** The way back to where the review opened from. */
  back: string;
  /** The previous person's button, by its accessible name. */
  previous: string;
  /** The next person's button, by its accessible name. */
  next: string;
  /** Where the review stands: "2 of 6 decided". */
  progress: (progress: CandidateShortlistProgress) => string;
  /** The progress bar's accessible name. */
  progressBar: string;
}

export const candidateShortlistReviewLabels: CandidateShortlistReviewLabels = {
  back: "Back",
  previous: "Previous person",
  next: "Next person",
  progress: ({ decided, total }) => `${decided} of ${total} decided`,
  progressBar: "Decided",
};

export interface CandidateShortlistReviewProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The shortlist's name, the review's heading. */
  title: ReactNode;
  /** A muted line under the title, such as the search the shortlist is for. Hidden on a phone. */
  subtitle?: ReactNode;
  /** The heading's level: 2 (the default), or 1 where the review is the page's main content. */
  titleLevel?: 1 | 2 | 3;
  /** Where the review stands, from `candidateShortlistProgress`. */
  progress: CandidateShortlistProgress;
  /** Leaves the review, such as back to the conversation it opened from. */
  onBack: () => void;
  /** Shows the previous person. Left out, the button is disabled. */
  onPrevious?: () => void;
  /** Shows the next person. Left out, the button is disabled. */
  onNext?: () => void;
  /**
   * The people, beside the detail, such as a CandidateShortlistQueue. Hidden
   * under 768px, where the detail takes the whole width and the header's
   * previous and next buttons move between people.
   */
  list?: ReactNode;
  /** Over the detail, such as a decision that didn't save. */
  alert?: ReactNode;
  /** The detail: the chosen person's card, or a CandidateShortlistReviewSummary. */
  children?: ReactNode;
  /** Under the detail, such as a control that moves on without deciding. */
  footer?: ReactNode;
  /**
   * The header's actions, such as the chosen person's Yes and No: between
   * previous and next where the header has room for them, on a row of their
   * own under it where it hasn't (a phone, a narrow pane). A control whose state lives
   * under the detail is drawn there through CandidateShortlistReviewActions
   * instead; both land in the same place.
   */
  actions?: ReactNode;
  /**
   * Names what the detail shows, such as the chosen person's id. When it
   * changes, the detail scrolls back to its top, and focus that was in the
   * detail (or was lost with it) moves to the detail, so a keyboard carries
   * on from the new person. Focus in the list or the header stays there.
   */
  detailKey?: Key;
  /** The detail region's accessible name, such as the chosen person's name. */
  detailLabel?: string;
  /**
   * Moves focus to the detail as the review first shows, for a host that
   * opens it in place of what had focus (the button that opened it, now
   * hidden), so a keyboard and a screen reader start in the review.
   */
  autoFocus?: boolean;
  /**
   * On a phone (under 768px), a sideways swipe across the detail moves
   * between people: left to `onNext`, right to `onPrevious`. It only ever
   * navigates. A touch that starts on a control, a pinch, a vertical
   * scroll, selected text or an open dialog is never a swipe. On by default;
   * the header's buttons stay the way to move without one.
   */
  swipe?: boolean;
  /** Overrides any of the header's words. */
  labels?: Partial<CandidateShortlistReviewLabels>;
}

/**
 * Reviewing a shortlist one person at a time, as a view of its own: a header
 * with a way back, the shortlist's name, and previous and next buttons either
 * side of the host's actions (each on the page's surface with a border in
 * the rule colour, the kit's `outline-subtle`); under it the list of people, with how many are
 * decided (in words over a thin bar) at its foot,
 * beside the detail the host draws, usually the chosen person's card. It
 * fills its container's height, the header staying put while the list and
 * the detail each scroll, so it needs a container with a height of its own.
 * Under 768px (the kit's `useIsMobile`) the list isn't drawn, the detail
 * takes the whole width, the way back is its arrow alone and the line under
 * the title says how many are decided.
 *
 * It holds no state: the host chooses who is shown, moves on after a
 * decision and owns what back means. The root is marked
 * `data-slot="candidate-shortlist-review"`.
 */
export function CandidateShortlistReview({
  title,
  subtitle,
  titleLevel = 2,
  progress,
  onBack,
  onPrevious,
  onNext,
  list,
  alert,
  children,
  footer,
  actions,
  detailKey,
  detailLabel,
  autoFocus = false,
  swipe = true,
  labels: labelOverrides,
  ...props
}: CandidateShortlistReviewProps) {
  const labels = { ...candidateShortlistReviewLabels, ...labelOverrides };
  const isMobile = useIsMobile();
  const detailRef = useRef<HTMLDivElement>(null);
  const [actionsOutlet, setActionsOutlet] = useState<HTMLElement | null>(null);
  const swiping = swipe && isMobile;
  const swipeHandlers = useSwipeNavigation(detailRef, { enabled: swiping, onNext, onPrevious });
  const shownKey = useRef(detailKey);
  const percent = progress.total > 0 ? Math.round((progress.decided / progress.total) * 100) : 0;
  const progressText = labels.progress(progress);
  const hasList = list != null && list !== false && !isMobile;
  // The words over the bar, starting where it starts.
  const progressBlock = (
    <Stack gap="none">
      <Text as="span" display="block" variant="small" tone="muted" whitespace="nowrap" truncate>{progressText}</Text>
      <Progress
        value={percent}
        className="h-1"
        aria-label={labels.progressBar}
        aria-valuenow={percent}
        aria-valuetext={progressText}
      />
    </Stack>
  );

  useBrowserLayoutEffect(() => {
    if (autoFocus) detailRef.current?.focus({ preventScroll: true });
    // On the first draw only: a later change of host mind moves nothing.
  }, []);

  useBrowserLayoutEffect(() => {
    if (shownKey.current === detailKey) return;
    shownKey.current = detailKey;
    const detail = detailRef.current;
    if (!detail) return;
    detail.scrollTop = 0;
    const active = document.activeElement;
    if (!active || active === document.body || detail.contains(active)) detail.focus({ preventScroll: true });
  }, [detailKey]);

  return (
    <ReviewActionsOutlet.Provider value={actionsOutlet}>
    <Stack
      data-slot="candidate-shortlist-review"
      gap="none"
      height="full"
      minHeight="zero"
      overflow="hidden"
      {...props}
      // The header's actions go by the review's own width, not the window's.
      className={cn("@container/shortlist-review", props.className)}
    >
      {/* No rule of its own: the panels under it start with theirs. */}
      <Stack
        data-slot="candidate-shortlist-review-header"
        direction="horizontal"
        gap="compact"
        align="center"
        wrap
        paddingX="md"
        paddingY="sm"
      >
        {isMobile ? (
          // The arrow alone, so the title keeps its room; the words still name it.
          <Button type="button" variant="outline-subtle" size="icon" shrink onClick={onBack} aria-label={labels.back} title={labels.back}>
            <Icon icon={ArrowLeft} />
          </Button>
        ) : (
          <Button type="button" variant="outline-subtle" size="sm" shrink onClick={onBack}>
            <Icon icon={ArrowLeft} />
            {labels.back}
          </Button>
        )}
        {/* From nothing, so a long title is cut short and never wraps the row. */}
        <FlexItem grow minWidth="zero" className="basis-0">
          <Heading level={3} as={`h${titleLevel}`} truncate>{title}</Heading>
          {isMobile ? (
            <Text variant="small" tone="muted" truncate>{progressText}</Text>
          ) : subtitle != null && subtitle !== false ? (
            <Text variant="small" tone="muted" truncate>{subtitle}</Text>
          ) : null}
        </FlexItem>
        {isMobile || hasList ? null : (
          // With no list to stand under, the progress is one of the header
          // row's own items, sized by the row so it never spills over the buttons.
          <FlexItem data-slot="candidate-shortlist-review-progress" basis="sm" minWidth="zero" overflow="hidden">
            {progressBlock}
          </FlexItem>
        )}
        {/* Previous and next either side of the actions, as one cluster, once
            the review is wide enough to hold them in the header row. Until
            then the cluster is no box of its own: the two buttons stay in the
            row and the actions take a row under it. */}
        <Stack
          data-slot="candidate-shortlist-review-controls"
          direction="horizontal"
          gap="sm"
          align="center"
          className="contents @3xl/shortlist-review:flex @3xl/shortlist-review:shrink-0"
        >
          <Button type="button" variant="outline-subtle" size="icon" aria-label={labels.previous} title={labels.previous} disabled={!onPrevious} onClick={onPrevious}>
            <Icon icon={ChevronLeft} />
          </Button>
          {/* The host's actions, and those drawn through CandidateShortlistReviewActions;
              nothing at all while empty. */}
          <Stack
            ref={setActionsOutlet}
            data-slot="candidate-shortlist-review-actions"
            direction="horizontal"
            gap="sm"
            align="center"
            className="order-last basis-full empty:hidden @3xl/shortlist-review:order-none @3xl/shortlist-review:shrink-0 @3xl/shortlist-review:basis-auto"
          >
            {actions}
          </Stack>
          <Button
            type="button"
            variant="outline-subtle"
            size="icon"
            aria-label={labels.next}
            title={labels.next}
            disabled={!onNext}
            onClick={onNext}
            // Out of the cluster, the pair keeps the 4px between its two buttons.
            className="-ml-2 @3xl/shortlist-review:ml-0"
          >
            <Icon icon={ChevronRight} />
          </Button>
        </Stack>
      </Stack>

      <Stack direction="horizontal" gap="none" grow minHeight="zero">
        {hasList ? (
          // Its basis, whatever its rows hold: they truncate inside it.
          <FlexItem data-slot="candidate-shortlist-review-list" basis="lg" shrink={false} minWidth="zero">
            <Stack height="full" gap="none" border="top">
              <Stack grow minHeight="zero" overflow="y-auto">
                {list}
              </Stack>
              {/* How far the review has got, at the foot of the people it counts:
                  it stays put while they scroll. */}
              <Stack data-slot="candidate-shortlist-review-progress" border="top" paddingX="md" paddingY="sm">
                {progressBlock}
              </Stack>
            </Stack>
          </FlexItem>
        ) : null}
        {/* The kit's muted surface, so the person's card stands out from it. */}
        <Stack
          ref={detailRef}
          data-slot="candidate-shortlist-review-detail"
          role="region"
          aria-label={detailLabel}
          tabIndex={-1}
          // A focus target for the person's card, not a control: no ring when it
          // takes focus. While it swipes, sideways moves are the page's, so a
          // browser's back gesture doesn't take a swipe; up and down still scroll.
          className={cn("outline-none", swiping && "touch-pan-y")}
          surface="muted"
          gap="none"
          grow
          minWidth="zero"
          overflow="y-auto"
          {...swipeHandlers}
        >
          <Inset space="md">
            {/* A new person comes in with the kit's soft rise, or with none for reduced motion. */}
            <Grid key={detailKey} columns={1} gap="md" maxWidth="xl" centered className="motion-safe:animate-soft-rise">
              {alert}
              {children}
              {footer}
            </Grid>
          </Inset>
        </Stack>
      </Stack>
    </Stack>
    </ReviewActionsOutlet.Provider>
  );
}

/** One person in a CandidateShortlistQueue. */
export interface CandidateShortlistQueueItem {
  /** A stable key, such as the person's id; `onSelect` is given it. */
  id: string;
  name: ReactNode;
  /** Their role and company, on one line under the name. */
  headline?: ReactNode;
  /** Their face, as media the host owns, such as the kit's PersonAvatar. */
  avatar?: ReactNode;
  /**
   * Their own cover, as media the host owns, over the row. Left out, the
   * kit's stock banner is drawn in its place, so every row is the same
   * height; `null` draws no cover.
   */
  cover?: ReactNode | null;
  /**
   * Deals the stock banner its design, the same one their card gets: the
   * person's id, say. Left out, the name is the seed where it is plain text.
   */
  coverSeed?: CandidateShortlistQueueSeed;
  /** Their grade, such as a compact CandidateGradeBadge. */
  grade?: ReactNode;
  /** Their recorded answer, shown at the row's end. Left out (or null), they are still to decide. */
  decision?: "yes" | "no" | null;
}

/** What deals a queue row's stock banner its design; see `CandidateCoverSeed`. */
export type CandidateShortlistQueueSeed = CandidateCoverSeed;

/** The words on a CandidateShortlistQueue. */
export interface CandidateShortlistQueueLabels {
  /** The list's accessible name. */
  list: string;
  yes: string;
  no: string;
}

export const candidateShortlistQueueLabels: CandidateShortlistQueueLabels = {
  list: "People in this shortlist",
  yes: "Yes",
  no: "No",
};

export interface CandidateShortlistQueueProps
  extends Omit<HTMLAttributes<HTMLElement>, "onSelect" | "children"> {
  items: readonly CandidateShortlistQueueItem[];
  /** The person shown beside the list: their row is marked `aria-current`. */
  selectedId?: string | null;
  onSelect: (id: string) => void;
  labels?: Partial<CandidateShortlistQueueLabels>;
}

/**
 * The people of a shortlist as rows to pick from, for a review's list: each
 * row the kit's InteractiveCard (a button) with the person's cover, their face
 * half over it, then their name and headline, their grade, and Yes or No once
 * they have one (a row with no cover keeps the face beside the name). The
 * cover is the one their card wears, in the same frame at its own 4:1 (so a
 * banner with words on it shows whole): their own, or the
 * kit's stock banner dealt by the same seed. The chosen row
 * takes the card's selected border and is marked `aria-current`. The rows are
 * a list in a `nav` named by `labels.list` and marked
 * `data-slot="candidate-shortlist-queue"`.
 */
export function CandidateShortlistQueue({
  items,
  selectedId,
  onSelect,
  labels: labelOverrides,
  ...props
}: CandidateShortlistQueueProps) {
  const labels = { ...candidateShortlistQueueLabels, ...labelOverrides };
  return (
    <Inset as="nav" space="xs" data-slot="candidate-shortlist-queue" aria-label={labels.list} {...props}>
      <List spacing="tight">
        {items.map((item) => {
          const current = item.id === selectedId;
          // Everyone but a row the host gave no cover (`null`) wears one.
          const covered = item.cover !== null;
          return (
            <ListItem key={item.id}>
              <InteractiveCard
                as="div"
                data-slot="candidate-shortlist-queue-item"
                selected={current}
                onClick={() => onSelect(item.id)}
                clip
                radius="lg"
                borderWidth="thin"
                display="block"
                textSize="sm"
                className="cursor-pointer"
              >
                <CandidateCoverHeader
                  cover={item.cover}
                  coverFallback="stock"
                  coverSeed={candidateCoverSeed(item.coverSeed, item.name)}
                  // The banner's own 4:1, so a person's banner shows whole; a row is
                  // never wide enough to reach the cap.
                  coverSize="compact"
                  padding="row"
                >
                  {covered && item.avatar != null ? (
                    // Half over the cover, ringed in the card's surface, with the name under it.
                    <span
                      data-slot="candidate-shortlist-queue-avatar"
                      className="relative -mt-6 mb-1 block w-fit rounded-full ring-2 ring-card"
                    >
                      {item.avatar}
                    </span>
                  ) : null}
                  <Stack direction="horizontal" gap="compact" align="center">
                    {covered ? null : item.avatar}
                    <Stack gap="none" grow minWidth="zero">
                      <Text as="span" display="block" variant="inherit" weight={current ? "semibold" : "medium"} truncate>
                        {item.name}
                      </Text>
                      {item.headline != null ? (
                        <Text as="span" display="block" variant="small" tone="muted" truncate>{item.headline}</Text>
                      ) : null}
                    </Stack>
                    {item.grade}
                    {item.decision === "yes" ? (
                      <Badge as="span" variant="secondary" size="micro-compact" gap="xs" weight="semibold" shrink>
                        <Icon icon={Check} size="xs" />
                        {labels.yes}
                      </Badge>
                    ) : item.decision === "no" ? (
                      <Badge as="span" variant="outline" size="micro-compact" gap="xs" weight="semibold" shrink>
                        <Icon icon={X} size="xs" />
                        {labels.no}
                      </Badge>
                    ) : null}
                  </Stack>
                </CandidateCoverHeader>
              </InteractiveCard>
            </ListItem>
          );
        })}
      </List>
    </Inset>
  );
}

/** Someone in a CandidateShortlistReviewSummary, with why they got their answer. */
export interface CandidateShortlistReviewSummaryPerson {
  id: string;
  name: ReactNode;
  /** Why: the reason given with the answer. Left out, `labels.noReason`. */
  reason?: ReactNode;
}

/** The words on a CandidateShortlistReviewSummary. */
export interface CandidateShortlistReviewSummaryLabels {
  /** The heading: "All 6 decided". */
  title: (total: number) => string;
  /** The line under it: "You said yes to 4 and no to 2." */
  description: (yes: number, no: number) => string;
  /** The Yes column's heading: "Yes (4)". */
  yes: (count: number) => string;
  /** The No column's heading: "No (2)". */
  no: (count: number) => string;
  /** Where someone has no reason. */
  noReason: string;
  /** The main button. */
  back: string;
  /** The second button, which goes through the people again. */
  reviewAgain: string;
}

export const candidateShortlistReviewSummaryLabels: CandidateShortlistReviewSummaryLabels = {
  title: (total) => `All ${total} decided`,
  description: (yes, no) => `You said yes to ${yes} and no to ${no}.`,
  yes: (count) => `Yes (${count})`,
  no: (count) => `No (${count})`,
  noReason: "No reason given",
  back: "Back",
  reviewAgain: "Look through them again",
};

export interface CandidateShortlistReviewSummaryProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  yes: readonly CandidateShortlistReviewSummaryPerson[];
  no: readonly CandidateShortlistReviewSummaryPerson[];
  /** Leaves the review. */
  onBack: () => void;
  /** Goes through the people again. Left out, there is no second button. */
  onReviewAgain?: () => void;
  /** The heading's level: 2 (the default), or 3 under a heading of the host's own. The columns' are one level under it. */
  titleLevel?: 2 | 3;
  labels?: Partial<CandidateShortlistReviewSummaryLabels>;
}

/**
 * The end of a review: everyone decided, the Yes and the No side by side
 * (stacked on a phone), each person with their reason, and the way back.
 * The root is marked `data-slot="candidate-shortlist-review-summary"`.
 */
export function CandidateShortlistReviewSummary({
  yes,
  no,
  onBack,
  onReviewAgain,
  titleLevel = 2,
  labels: labelOverrides,
  ...props
}: CandidateShortlistReviewSummaryProps) {
  const labels = { ...candidateShortlistReviewSummaryLabels, ...labelOverrides };
  const columnTag = titleLevel === 2 ? "h3" : "h4";
  const columns = [
    { key: "yes", heading: labels.yes(yes.length), people: yes },
    { key: "no", heading: labels.no(no.length), people: no },
  ];

  return (
    <Stack data-slot="candidate-shortlist-review-summary" gap="lg" {...props}>
      <Stack gap="xs">
        <Heading level={2} as={`h${titleLevel}`}>{labels.title(yes.length + no.length)}</Heading>
        <Text variant="muted">{labels.description(yes.length, no.length)}</Text>
      </Stack>
      <Grid columns={2} gap="md">
        {columns.map((column) => (
          <Card key={column.key} padding="md" data-decision={column.key}>
            <Stack gap="compact">
              <Heading level={4} as={columnTag}>{column.heading}</Heading>
              {column.people.length > 0 ? (
                <List spacing="normal">
                  {column.people.map((person) => (
                    <ListItem key={person.id}>
                      <Text as="span" display="block" variant="inherit" size="sm" weight="semibold">{person.name}</Text>
                      <Text as="span" display="block" variant="small" tone="muted">{person.reason ?? labels.noReason}</Text>
                    </ListItem>
                  ))}
                </List>
              ) : null}
            </Stack>
          </Card>
        ))}
      </Grid>
      <Stack direction="horizontal" gap="compact" wrap>
        <Button type="button" onClick={onBack}>
          <Icon icon={ArrowLeft} />
          {labels.back}
        </Button>
        {onReviewAgain ? (
          <Button type="button" variant="outline" onClick={onReviewAgain}>{labels.reviewAgain}</Button>
        ) : null}
      </Stack>
    </Stack>
  );
}
