"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@epicbagel/saas-kit/primitives/avatar";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { initials } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowRight, Check, UsersRound, X } from "lucide-react";
import { Fragment, useId, type HTMLAttributes, type ReactNode, type Ref } from "react";

import type { CandidateEmptyCopy } from "./candidate-empty-copy";

/** Where the review of a shortlist stands: how many people, and how many have a Yes or a No. */
export interface CandidateShortlistProgress {
  total: number;
  yes: number;
  no: number;
  /** Yes and No together. */
  decided: number;
  /** Still to decide. */
  left: number;
}

/**
 * A shortlist's progress from its size and its Yes and No counts. Counts are
 * clamped, so a decision the host counts twice never shows more decided than
 * there are people.
 */
export function candidateShortlistProgress(total: number, yes = 0, no = 0): CandidateShortlistProgress {
  const people = Math.max(0, Math.floor(total));
  const yesCount = Math.min(Math.max(0, Math.floor(yes)), people);
  const noCount = Math.min(Math.max(0, Math.floor(no)), people - yesCount);
  const decided = yesCount + noCount;
  return { total: people, yes: yesCount, no: noCount, decided, left: people - decided };
}

/** "1 person", "6 people". */
function peopleCount(count: number) {
  return `${count} ${count === 1 ? "person" : "people"}`;
}

/** "Priya", "Priya and Tom", "Priya, Tom and Daniel", "Priya, Tom and 4 more". */
function joinNames(names: readonly string[], more: number) {
  const all = more > 0 ? [...names, `${more} more`] : [...names];
  if (all.length <= 1) return all.join("");
  return `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
}

/** The words on a CandidateShortlistCard and the review that opens from it. */
export interface CandidateShortlistCardLabels {
  /** The first names under the avatars, with how many more there are than it names. */
  names: (firstNames: readonly string[], more: number) => string;
  /** Where the review stands: "2 of 6 decided". The Yes and No counts sit beside it. */
  progress: (progress: CandidateShortlistProgress) => string;
  /** The Yes count's badge, which is also what a screen reader says: "3 yes". */
  yes: (count: number) => string;
  /** The No count's badge: "1 no". */
  no: (count: number) => string;
  /** The faces' group, by its accessible name, when they can be picked. */
  faces: string;
  /** A face's button, by its accessible name: "Review Alex Morgan". */
  selectPerson: (name: string) => string;
  /** The "+N" face's button, which opens the review as the main button does. */
  others: (count: number) => string;

  /** The progress bar's accessible name. */
  progressBar: string;
  /** The button while nobody is decided: "Review 6 people". */
  review: (total: number) => string;
  /** The button part way through: "Continue review (4 left)". */
  continue: (left: number) => string;
  /** The button once everyone is decided. */
  open: string;
}

export const candidateShortlistCardLabels: CandidateShortlistCardLabels = {
  names: joinNames,
  progress: ({ total, decided }) => {
    if (decided === 0) return "None decided yet";
    return decided === total ? `All ${total} decided` : `${decided} of ${total} decided`;
  },
  yes: (count) => `${count} yes`,
  no: (count) => `${count} no`,
  faces: "People in this shortlist",
  selectPerson: (name) => `Review ${name}`,
  others: (count) => `Review all, ${count} more`,

  progressBar: "Decided",
  review: (total) => `Review ${peopleCount(total)}`,
  continue: (left) => `Continue review (${left} left)`,
  open: "Open shortlist",
};

/** The label the card's button carries, from where the review stands. */
export function candidateShortlistReviewLabel(
  progress: CandidateShortlistProgress,
  labels: Pick<CandidateShortlistCardLabels, "review" | "continue" | "open"> = candidateShortlistCardLabels,
): string {
  if (progress.decided === 0) return labels.review(progress.total);
  return progress.left > 0 ? labels.continue(progress.left) : labels.open;
}

/** One person on the card: drawn in the avatar stack and named in the line under it. */
export interface CandidateShortlistCardPerson {
  /** A stable key, such as the person's id. */
  id: string;
  /** The full name, for the avatar's initials. */
  name: string;
  /** The name the line under the avatars uses. Left out, the first word of `name`. */
  firstName?: string;
  /** Their photo, already resolved by the host; initials show without one. */
  photoUrl?: string | null;
}

export interface CandidateShortlistCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The shortlist's name, the card's heading. It names the section. */
  title: ReactNode;
  /** A short label above the title, such as which delivery this is. */
  eyebrow?: ReactNode;
  /** A muted line under the title: why these people. */
  description?: ReactNode;
  /** Beside the heading, at its end, such as a status badge. It keeps its width. */
  status?: ReactNode;
  /** The shortlist's people, in its order. None shows the blank slate in place of the rest. */
  people: readonly CandidateShortlistCardPerson[];
  /** How many have a Yes and how many a No. Left out, nobody is decided yet. */
  decisions?: { yes: number; no: number };
  /**
   * Opens the review. The button reads "Review 6 people", then "Continue
   * review (4 left)", then "Open shortlist" once everyone is decided. Left
   * out, there is no button.
   */
  onReview?: () => void;
  /**
   * Opens the review at one person. Given it, each face is a button, named
   * "Review Alex Morgan" with the full name as its tooltip, and the "+N"
   * face opens the review as `onReview` does. Left out, the faces are
   * decoration.
   */
  onSelectPerson?: (id: string) => void;
  /** Replaces the button's derived words. */
  reviewLabel?: ReactNode;
  /** The button, for a host that moves focus back to it, such as on returning from the review. */
  reviewRef?: Ref<HTMLButtonElement>;
  /** Under the card, such as where the shortlist is delivered. Not shown while it holds nobody. */
  footer?: ReactNode;
  /** The blank slate's wording. Defaults to "No candidates shortlisted yet". */
  empty?: CandidateEmptyCopy;
  /** How many faces the stack shows before "+N". Defaults to 6. */
  maxAvatars?: number;
  /** The heading's level: 2 (the default), 3 or 4, to fit the page's outline. */
  titleLevel?: 2 | 3 | 4;
  /** Overrides any of the card's words. */
  labels?: Partial<CandidateShortlistCardLabels>;
}

/**
 * A shortlist as one compact card, for a thread or a feed: the title over
 * why these people, a stack of their faces with
 * their first names, how far the review has got with the Yes and No counts
 * as badges, and one button that opens the review the host draws elsewhere
 * (`CandidateShortlistReview`). The people themselves aren't drawn here.
 *
 * The root is a `section` named by its title and marked
 * `data-slot="candidate-shortlist-card"`; the card inside it is the kit's
 * Card, which keeps its own `data-slot`. The footer sits under the card.
 */
export function CandidateShortlistCard({
  title,
  eyebrow,
  description,
  status,
  people,
  decisions,
  onReview,
  onSelectPerson,
  reviewLabel,
  reviewRef,
  footer,
  empty = { title: "No candidates shortlisted yet" },
  maxAvatars = 6,
  titleLevel = 2,
  labels: labelOverrides,
  ...props
}: CandidateShortlistCardProps) {
  const titleId = useId();
  const labels = { ...candidateShortlistCardLabels, ...labelOverrides };
  const progress = candidateShortlistProgress(people.length, decisions?.yes, decisions?.no);
  const shown = people.slice(0, Math.max(1, maxAvatars));
  const more = people.length - shown.length;
  const firstNames = shown.map((person) => person.firstName?.trim() || person.name.trim().split(/\s+/)[0] || person.name);
  const percent = progress.total > 0 ? Math.round((progress.decided / progress.total) * 100) : 0;
  const isEmpty = people.length === 0;

  return (
    <Stack
      as="section"
      data-slot="candidate-shortlist-card"
      aria-labelledby={titleId}
      gap="md"
      width="full"
      {...props}
    >
      <Card padding="responsive" width="full">
        <Stack gap="md">
          <Stack direction="horizontal" gap="md" align="start" justify="between">
            <Stack gap="xs" minWidth="zero">
              {eyebrow ? <Text variant="eyebrow">{eyebrow}</Text> : null}
              <Heading id={titleId} level={2} as={`h${titleLevel}`}>{title}</Heading>
              {description ? <Text variant="muted">{description}</Text> : null}
            </Stack>
            {status != null && status !== false ? <FlexItem shrink={false}>{status}</FlexItem> : null}
          </Stack>

          {isEmpty ? (
            <EmptyState
              variant="empty"
              size="inline"
              icon={UsersRound}
              title={empty.title}
              description={empty.description ?? ""}
            />
          ) : (
            <>
              <Stack direction="horizontal" gap="compact" align="center" wrap>
                {/* Decoration, unless they can be picked: the names beside them say who is here. */}
                <Stack
                  direction="horizontal"
                  gap="none"
                  overlap="sm"
                  aria-hidden={onSelectPerson ? undefined : "true"}
                  role={onSelectPerson ? "group" : undefined}
                  aria-label={onSelectPerson ? labels.faces : undefined}
                  data-slot="candidate-shortlist-card-avatars"
                >
                  {/* The kit's bordered avatar, so each face stands clear of the one it overlaps. */}
                  {shown.map((person) => {
                    const face = (
                      <Avatar size="sm" border surface="muted">
                        {person.photoUrl ? <AvatarImage src={person.photoUrl} alt="" /> : null}
                        <AvatarFallback>
                          <Text as="span" variant="inherit" size="xs" weight="medium">{initials(person.name)}</Text>
                        </AvatarFallback>
                      </Avatar>
                    );
                    // Each face the kit's round, bare button, positioned so each paints over the one before.
                    return onSelectPerson ? (
                      <Button
                        key={person.id}
                        type="button"
                        variant="ghost"
                        size="bare"
                        shape="circle"
                        position="relative"
                        aria-label={labels.selectPerson(person.name)}
                        title={person.name}
                        onClick={() => onSelectPerson(person.id)}
                      >
                        {face}
                      </Button>
                    ) : <Fragment key={person.id}>{face}</Fragment>;
                  })}
                  {more > 0 ? (() => {
                    const face = (
                      <Avatar size="sm" border surface="muted">
                        <AvatarFallback>
                          <Text as="span" variant="inherit" size="xs" weight="medium">+{more}</Text>
                        </AvatarFallback>
                      </Avatar>
                    );
                    return onSelectPerson && onReview ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="bare"
                        shape="circle"
                        position="relative"
                        aria-label={labels.others(more)}
                        title={labels.others(more)}
                        onClick={onReview}
                      >
                        {face}
                      </Button>
                    ) : face;
                  })() : null}
                </Stack>
                <Text variant="small" tone="muted" minWidth="zero">
                  {labels.names(firstNames, more)}
                </Text>
              </Stack>

              <Stack gap="xs" data-slot="candidate-shortlist-card-progress">
                <Progress
                  value={percent}
                  className="h-1"
                  aria-label={labels.progressBar}
                  aria-valuenow={percent}
                  aria-valuetext={labels.progress(progress)}
                />
                <Stack direction="horizontal" gap="sm" align="center" justify="between" wrap>
                  <Text variant="small" tone="muted">{labels.progress(progress)}</Text>
                  {progress.decided > 0 ? (
                    // The queue's own Yes and No badges, the count in the words a screen reader says.
                    <Stack direction="horizontal" gap="xs" align="center" data-slot="candidate-shortlist-card-decisions">
                      <Badge as="span" variant="secondary" size="micro-compact" gap="xs" weight="semibold" shrink>
                        <Icon icon={Check} size="xs" />
                        {labels.yes(progress.yes)}
                      </Badge>
                      <Badge as="span" variant="outline" size="micro-compact" gap="xs" weight="semibold" shrink>
                        <Icon icon={X} size="xs" />
                        {labels.no(progress.no)}
                      </Badge>
                    </Stack>
                  ) : null}
                </Stack>
              </Stack>

              {onReview ? (
                <Stack direction="horizontal">
                  <Button ref={reviewRef} type="button" onClick={onReview}>
                    {reviewLabel ?? candidateShortlistReviewLabel(progress, labels)}
                    <Icon icon={ArrowRight} />
                  </Button>
                </Stack>
              ) : null}
            </>
          )}
        </Stack>
      </Card>
      {isEmpty ? null : footer}
    </Stack>
  );
}
