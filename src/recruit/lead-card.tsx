"use client";

import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { InteractiveCard } from "@epicbagel/saas-kit/primitives/interactive-card";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Ban } from "lucide-react";
import type { ElementType, HTMLAttributes, Key, MouseEvent, ReactNode } from "react";

import { shouldActivateCandidateCard } from "./candidate-card-activation";
import type { CandidateEmptyCopy } from "./candidate-empty-copy";
import type { CandidatePipelineBoardLabels } from "./candidate-pipeline-board";
import {
  RecordNextStep,
  type RecordNextStepLabelOverrides,
  type RecordNextStepProps,
} from "./record-next-step";

/** A small count on a lead card, such as how often a link was opened. */
export interface LeadCardCount {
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
export type LeadCardNextStep = Pick<RecordNextStepProps, "step" | "due" | "dueDateTime" | "urgency" | "icon">;

export interface LeadCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "onSelect" | "title" | "children"> {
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

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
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
export function LeadCard({
  company,
  jobTitle,
  logo,
  contact,
  contactTitle,
  nextStep,
  lastActivity,
  lastActivityAt,
  counts = [],
  badges,
  restriction,
  onSelect,
  nextStepLabels,
  ...props
}: LeadCardProps) {
  const hasContact = shown(contact) || shown(contactTitle);
  const hasFoot = shown(lastActivity) || shown(lastActivityAt) || counts.length > 0;
  const restricted = shown(restriction);

  return (
    <InteractiveCard
      radius="lg"
      textSize="sm"
      padding="compact"
      display="block"
      onClick={(event: MouseEvent<HTMLElement>) => {
        if (shouldActivateCandidateCard(event)) onSelect();
      }}
      data-slot="lead-card"
      data-urgency={nextStep?.urgency ?? "none"}
      data-restricted={restricted || undefined}
      {...props}
    >
      {/* A button holds phrasing content only, so every part is a span. */}
      <Stack as="span" gap="sm" minWidth="zero" textAlign="start">
        <Stack as="span" direction="horizontal" gap="sm" align="start" minWidth="zero">
          {logo}
          <Stack as="span" gap="none" grow minWidth="zero">
            <Text as="span" display="block" weight="medium" truncate>
              {company}
            </Text>
            {shown(jobTitle) ? (
              <Text as="span" display="block" size="xs" tone="muted" truncate>
                {jobTitle}
              </Text>
            ) : null}
          </Stack>
          {restricted ? (
            <Badge as="span" variant="destructive" size="micro" shrink gap="xs">
              <Icon icon={Ban} size="xs" />
              {restriction}
            </Badge>
          ) : null}
        </Stack>
        {hasContact ? (
          <Text as="span" display="block" size="xs" truncate data-slot="lead-card-contact">
            {contact}
            {shown(contact) && shown(contactTitle) ? <span aria-hidden> · </span> : null}
            {shown(contactTitle) ? (
              <Text as="span" variant="inherit" tone="muted">
                {contactTitle}
              </Text>
            ) : null}
          </Text>
        ) : null}
        {shown(badges) ? (
          <Stack as="span" direction="horizontal" gap="xs" align="center" wrap>
            {badges}
          </Stack>
        ) : null}
        {nextStep ? <RecordNextStep as="span" size="compact" {...nextStep} labels={nextStepLabels} /> : null}
        {hasFoot ? (
          <Stack as="span" direction="horizontal" gap="sm" align="center" justify="between" minWidth="zero">
            <Text as="span" display="block" size="xs" tone="muted" truncate minWidth="zero">
              {lastActivity}
              {shown(lastActivity) && shown(lastActivityAt) ? <span aria-hidden> · </span> : null}
              {lastActivityAt}
            </Text>
            {counts.length > 0 ? (
              <Stack as="span" direction="horizontal" gap="sm" align="center" shrink={false}>
                {counts.map((count) => (
                  <Stack
                    key={count.id}
                    as="span"
                    direction="horizontal"
                    gap="xs"
                    align="center"
                    tone="muted"
                    textSize="xs"
                    title={count.label}
                    data-slot="lead-card-count"
                  >
                    {count.icon ? <Icon icon={count.icon} size="xs" /> : null}
                    <Text as="span" variant="inherit" numeric="tabular">
                      {count.value}
                    </Text>
                    <span className="sr-only">{` ${count.label}`}</span>
                  </Stack>
                ))}
              </Stack>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </InteractiveCard>
  );
}

/**
 * `CandidatePipelineBoard`'s wording for a board of leads, in place of its
 * candidate defaults: pass it as the board's `labels`, spread under any of
 * your own.
 */
export const leadBoardLabels: Partial<CandidatePipelineBoardLabels> = {
  columnEmpty: (stage) => `No leads in ${stage}`,
  columnEmptyDescription: "Move a lead here when it reaches this stage.",
  columnNoMatchesDescription: (stage) => `No lead in ${stage} matches this view.`,
  noMatches: "No leads match this view",
  noMatchesDescription: "Clear the search or filters to see every lead.",
};

/** `CandidatePipelineBoard`'s blank slate for a board with no leads on it. */
export const leadBoardEmpty: CandidateEmptyCopy = { title: "No leads yet" };
