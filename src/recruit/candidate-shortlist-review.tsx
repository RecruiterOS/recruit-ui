"use client";

import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type Key,
  type ReactNode,
} from "react";

import type { CandidateShortlistProgress } from "./candidate-shortlist-card";

// A layout effect in the browser; nothing on a server, where there is nothing to scroll or focus.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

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
  /** Overrides any of the header's words. */
  labels?: Partial<CandidateShortlistReviewLabels>;
}

/**
 * Reviewing a shortlist one person at a time, as a view of its own: a header
 * with a way back, the shortlist's name, how many are decided (in words and a
 * thin bar) and previous and next buttons; under it the list of people
 * beside the detail the host draws, usually the chosen person's card. It
 * fills its container's height, the header staying put while the list and
 * the detail each scroll, so it needs a container with a height of its own.
 * Under 768px the list is hidden and the detail takes the whole width.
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
  detailKey,
  detailLabel,
  autoFocus = false,
  labels: labelOverrides,
  ...props
}: CandidateShortlistReviewProps) {
  const labels = { ...candidateShortlistReviewLabels, ...labelOverrides };
  const detailRef = useRef<HTMLDivElement>(null);
  const shownKey = useRef(detailKey);
  const percent = progress.total > 0 ? Math.round((progress.decided / progress.total) * 100) : 0;
  const progressText = labels.progress(progress);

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
    <Stack
      data-slot="candidate-shortlist-review"
      gap="none"
      height="full"
      minHeight="zero"
      overflow="hidden"
      {...props}
    >
      <Stack
        data-slot="candidate-shortlist-review-header"
        direction="horizontal"
        gap="compact"
        align="center"
        border="bottom"
        paddingX="md"
        paddingY="sm"
      >
        <FlexItem shrink={false}>
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            <Icon icon={ArrowLeft} />
            {/* On a phone the arrow alone, so the title keeps its room; the words still name it. */}
            <span className="max-md:sr-only">{labels.back}</span>
          </Button>
        </FlexItem>
        <FlexItem grow minWidth="zero">
          <Heading level={3} as={`h${titleLevel}`} truncate>{title}</Heading>
          {subtitle != null && subtitle !== false ? (
            <Text variant="small" tone="muted" truncate className="max-md:hidden">{subtitle}</Text>
          ) : null}
          <Text variant="small" tone="muted" truncate className="md:hidden">{progressText}</Text>
        </FlexItem>
        <Stack direction="horizontal" gap="sm" align="center" shrink={false} className="max-md:hidden" data-slot="candidate-shortlist-review-progress">
          <Text as="span" variant="small" tone="muted" whitespace="nowrap">{progressText}</Text>
          <Progress
            value={percent}
            className="h-1 w-28"
            aria-label={labels.progressBar}
            aria-valuenow={percent}
            aria-valuetext={progressText}
          />
        </Stack>
        <Stack direction="horizontal" gap="xs" shrink={false}>
          <Button type="button" variant="outline" size="icon" aria-label={labels.previous} title={labels.previous} disabled={!onPrevious} onClick={onPrevious}>
            <Icon icon={ChevronLeft} />
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label={labels.next} title={labels.next} disabled={!onNext} onClick={onNext}>
            <Icon icon={ChevronRight} />
          </Button>
        </Stack>
      </Stack>

      <Stack direction="horizontal" gap="none" grow minHeight="zero">
        {list != null && list !== false ? (
          <div
            data-slot="candidate-shortlist-review-list"
            className="hidden w-72 shrink-0 flex-col overflow-y-auto border-r md:flex lg:w-80"
          >
            {list}
          </div>
        ) : null}
        <FlexItem
          ref={detailRef}
          data-slot="candidate-shortlist-review-detail"
          role="region"
          aria-label={detailLabel}
          tabIndex={-1}
          grow
          minWidth="zero"
          overflow="y-auto"
          className="outline-none"
        >
          <Stack gap="md" className="mx-auto w-full max-w-2xl px-4 py-6 md:px-8 md:py-8">
            {alert}
            {children}
            {footer}
          </Stack>
        </FlexItem>
      </Stack>
    </Stack>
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
  /** Their grade, such as a compact CandidateGradeBadge. */
  grade?: ReactNode;
  /** Their recorded answer, shown at the row's end. Left out (or null), they are still to decide. */
  decision?: "yes" | "no" | null;
}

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
 * row the person's face, name and headline, their grade, and Yes or No once
 * they have one. The chosen row is shaded and marked `aria-current`. Each
 * row is a button. The root is a `nav` named by `labels.list` and marked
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
    <nav data-slot="candidate-shortlist-queue" aria-label={labels.list} {...props}>
      <ul role="list" className="m-0 list-none p-0">
        {items.map((item) => {
          const current = item.id === selectedId;
          return (
            <li key={item.id}>
              <button
                type="button"
                data-slot="candidate-shortlist-queue-item"
                aria-current={current ? "true" : undefined}
                onClick={() => onSelect(item.id)}
                className="flex w-full items-center gap-3 border-0 border-b bg-transparent px-4 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-[current=true]:bg-muted"
              >
                {item.avatar}
                <FlexItem grow minWidth="zero">
                  <Text as="span" display="block" variant="inherit" size="sm" weight={current ? "semibold" : "medium"} truncate>
                    {item.name}
                  </Text>
                  {item.headline != null ? (
                    <Text as="span" display="block" variant="small" tone="muted" truncate>{item.headline}</Text>
                  ) : null}
                </FlexItem>
                {item.grade}
                <Stack as="span" direction="horizontal" justify="end" shrink={false} className="w-12">
                  {item.decision === "yes" ? (
                    <Text as="span" display="inline-flex" variant="inherit" size="xs" weight="semibold" className="items-center gap-0.5">
                      <Icon icon={Check} size="xs" />
                      {labels.yes}
                    </Text>
                  ) : item.decision === "no" ? (
                    <Text as="span" display="inline-flex" variant="inherit" size="xs" weight="semibold" tone="muted" className="items-center gap-0.5">
                      <Icon icon={X} size="xs" />
                      {labels.no}
                    </Text>
                  ) : null}
                </Stack>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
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
      <div className="grid gap-4 sm:grid-cols-2">
        {columns.map((column) => (
          <Card key={column.key} padding="md" data-decision={column.key}>
            <Stack gap="compact">
              <Heading level={4} as={columnTag}>{column.heading}</Heading>
              {column.people.length > 0 ? (
                <ul role="list" className="m-0 flex list-none flex-col gap-3 p-0">
                  {column.people.map((person) => (
                    <li key={person.id}>
                      <Text as="span" display="block" variant="inherit" size="sm" weight="semibold">{person.name}</Text>
                      <Text as="span" display="block" variant="small" tone="muted">{person.reason ?? labels.noReason}</Text>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Stack>
          </Card>
        ))}
      </div>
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
