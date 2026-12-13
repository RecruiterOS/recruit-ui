"use client";

import { cn } from "@epicbagel/saas-kit/lib/utils";
import { DefinitionItem, DefinitionList } from "@epicbagel/saas-kit/primitives/definition-list";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { InteractiveCard } from "@epicbagel/saas-kit/primitives/interactive-card";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { Spacer } from "@epicbagel/saas-kit/primitives/spacer";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useId, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

import { shouldActivateCandidateCard } from "./candidate-card-activation";
import {
  CandidateCoverHeader,
  candidateCoverSeed,
  type CandidateCoverImageSize,
  type CandidateCoverSeed,
} from "./candidate-cover-header";

// CandidateReviewActionRow marks its inline controls with this slot.
const SUPPRESS_ACTION_ROW_KEYLINE =
  "[&_[data-slot=candidate-review-action-row-controls]]:border-t-0 [&_[data-slot=candidate-review-action-row-controls]]:pt-0";

export interface CandidateReviewFact {
  label: ReactNode;
  value: ReactNode;
}

export interface CandidateReviewCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "title"> {
  name: ReactNode;
  avatar?: ReactNode;
  /**
   * The person's own cover, as media the host owns. Left out, the kit's
   * stock banner (`CoverBanner`) is drawn in its place, in the theme's
   * colours, so everyone's card is the same height; `null` draws no cover.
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
  headline?: ReactNode;
  headerActions?: ReactNode;
  beforeFacts?: ReactNode;
  facts?: readonly CandidateReviewFact[];
  /**
   * How the facts are set out. `spread` (the default): each value at the far
   * end of its row, for short values such as a grade or a place. `columns`:
   * every value starting on the same edge beside its label, for values that
   * are words or run to a second line.
   */
  factsLayout?: "spread" | "columns";
  insight?: CandidateReviewFact;
  /**
   * Rendered verbatim so a caller-owned action section is never double padded.
   * Left out on a card with an `insight`, the insight ends the card: its
   * surface runs to the card's edge, with no rule or strip under it.
   */
  actions?: ReactNode;
  selected?: boolean;
  subdued?: boolean;
  onSelect?: () => void;
  selectLabel?: string;
  /**
   * The name heading's level, 3 by default, to fit the page's outline. It
   * keeps the same size at every level.
   */
  titleLevel?: 2 | 3 | 4 | 5;
}

/** A slot-driven human-review card with no knowledge of records or decisions. */
export function CandidateReviewCard(props: CandidateReviewCardProps) {
  return <RecordReviewCard data-slot="candidate-review-card" selectLabel="Open candidate review" {...props} />;
}

/** Shared record layout for a person under review or a prospective client. */
export function RecordReviewCard({
  name,
  avatar,
  cover,
  coverSeed,
  coverSize,
  headline,
  headerActions,
  beforeFacts,
  facts = [],
  factsLayout = "spread",
  insight,
  actions,
  selected = false,
  subdued = false,
  onSelect,
  selectLabel = "Open record",
  titleLevel = 3,
  "aria-expanded": ariaExpanded,
  className,
  ...props
}: CandidateReviewCardProps) {
  const generatedId = useId();
  const nameId = `${generatedId}-name`;
  const actionId = `${generatedId}-action`;
  const ruled = facts.length > 0 || insight != null;
  const endsOnInsight = insight != null && (actions == null || actions === false);

  return (
    <InteractiveCard
      as="article"
      data-slot="record-review-card"
      selected={selected}
      borderWidth="thin"
      clip
      display="block"
      opacity={subdued ? "subdued" : "full"}
      className={className}
      {...props}
    >
      {onSelect ? (
        <button
          type="button"
          data-slot="candidate-review-card-trigger"
          aria-label={selectLabel === "Open candidate review" ? undefined : selectLabel}
          aria-labelledby={selectLabel === "Open candidate review" ? `${actionId} ${nameId}` : undefined}
          aria-current={selected || undefined}
          aria-expanded={ariaExpanded}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] border-0 bg-transparent p-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:ring-offset-0"
          onClick={onSelect}
        >
          {selectLabel === "Open candidate review" ? (
            <span id={actionId} className="sr-only">{selectLabel}</span>
          ) : null}
        </button>
      ) : null}
      <div
        data-slot="candidate-review-card-content"
        // The facts list and the insight already end on a rule, so an action
        // row under them drops its own keyline rather than draw a second one.
        className={cn("h-full", ruled && SUPPRESS_ACTION_ROW_KEYLINE)}
        onClick={
          onSelect
            ? (event: MouseEvent<HTMLDivElement>) => {
                if (shouldActivateCandidateCard(event)) onSelect();
              }
            : undefined
        }
      >
        <Stack gap="none" height="full">
          <FlexItem grow minHeight="zero">
            <CandidateCoverHeader
              cover={cover}
              coverFallback="stock"
              coverSeed={candidateCoverSeed(coverSeed, name)}
              coverSize={coverSize}
              padding="lg"
            >
              <Grid
                columns={null}
                gap="md"
                className="grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
              >
                <Stack direction="horizontal" gap="md" align="start" minWidth="zero">
                  {avatar}
                  <FlexItem grow minWidth="zero">
                    <Heading id={nameId} level={3} as={`h${titleLevel}`}>{name}</Heading>
                    {headline != null ? (
                      <Text variant="caption" size="sm" marginTop="xs">
                        {headline}
                      </Text>
                    ) : null}
                  </FlexItem>
                </Stack>
                {headerActions != null ? (
                  <div
                    data-slot="candidate-review-card-header-actions"
                    className="justify-self-start sm:justify-self-auto"
                  >
                    {headerActions}
                  </div>
                ) : null}
              </Grid>
            </CandidateCoverHeader>

            {beforeFacts}

            {facts.length > 0 ? (
              // Inset like the header and the action row, so the labels line
              // up under the avatar; the rules above and below run edge to edge.
              <PanelSection
                data-slot="candidate-review-card-facts"
                padding="none"
                paddingX="lg"
                className="border-y"
              >
                <DefinitionList layout={factsLayout}>
                  {facts.map((fact, index) => (
                    <DefinitionItem key={index} label={fact.label}>
                      {fact.value}
                    </DefinitionItem>
                  ))}
                </DefinitionList>
              </PanelSection>
            ) : null}

            {insight != null ? (
              <>
                <Spacer size="xs" />
                {/* With no actions under it the insight ends the card: its
                    surface runs to the card's edge, with no rule or strip after it. */}
                <PanelSection data-slot="candidate-review-card-insight" border={endsOnInsight ? "none" : "bottom"} surface="muted" padding="default">
                  <Text variant="eyebrow" marginBottom="sm">
                    {insight.label}
                  </Text>
                  {/* A div, so the value can hold more than a line of words: a step with its glyph, a short list. */}
                  <Text as="div" variant="muted" size="sm">
                    {insight.value}
                  </Text>
                </PanelSection>
              </>
            ) : null}
          </FlexItem>
          {actions}
          {endsOnInsight ? null : <Spacer size="md" />}
        </Stack>
      </div>
    </InteractiveCard>
  );
}
