"use client";

import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading, type HeadingLevel } from "@epicbagel/saas-kit/primitives/heading";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useId, useState, type HTMLAttributes, type ReactNode } from "react";

import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/** One way through a blocked search: a button the reader can pick. */
export interface SourcingBlockerOption {
  /** Tells the option from the others, and tells the host which was picked. */
  id: string;
  /** The button's words, already worded by the host: "Ask about growth on the first call". */
  label: ReactNode;
}

/** Host-owned wording for the card's fixed parts. */
export interface SourcingBlockerLabels {
  /** The card's heading: the no, said first. */
  headline: ReactNode;
  /** How many people were judged, given the count: "13 strong people". */
  judged: (count: number) => string;
  /** How many of them can be sent, given the count: "0 I can send you". */
  confirmed: (count: number) => string;
  /** Leads into the requirement that cut them. */
  lead: ReactNode;
  /** Marks the recommended option, given who recommends it: "Scout's pick". */
  pick: (agentName: string) => string;
  /** The accessible name of the options, as a group. */
  options: string;
}

export const sourcingBlockerLabels: Readonly<SourcingBlockerLabels> = Object.freeze({
  headline: "I’ve hit a wall, so I’ve stopped until you pick a way through.",
  judged: (count: number) => `${count} strong ${count === 1 ? "person" : "people"}`,
  confirmed: (count: number) => `${count} I can send you`,
  lead: "Every one falls on the same line:",
  pick: (agentName: string) => `${agentName}’s pick`,
  options: "Ways through",
});

/** The most alternatives the card offers beside the recommended one. */
export const SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;

export interface SourcingBlockerCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Who ran the search, for the mark on the recommended option ("Scout's pick"). */
  agentName: string;
  /** How many people the run judged. */
  judged: number;
  /** How many of them met the requirement, and so can be sent: usually none. */
  confirmed: number;
  /** The requirement that cut them, in the brief's own words. Shown quoted. */
  requirement: ReactNode;
  /** One line on why it can't be met, such as why it can't be seen on a profile. */
  reason?: ReactNode;
  /** The one change whoever ran the search recommends: the card's primary button. */
  recommended: SourcingBlockerOption;
  /** Other ways through, such as keeping the requirement, loosening it or pausing: the first three show. */
  alternatives?: readonly SourcingBlockerOption[];
  /**
   * Takes the option the reader picked. While a promise it returns is
   * pending every option is held. Without it the card states the blocker
   * and offers nothing, as it does once the reader has answered.
   */
  onPick?: (option: SourcingBlockerOption) => unknown;
  /** Holds every option, such as while a reply is already on its way. */
  held?: boolean;
  /** The heading's level: 3 by default, under a page's h1 and a thread's h2. */
  headingLevel?: HeadingLevel;
  labels?: Partial<SourcingBlockerLabels>;
}

// An option takes its words' height rather than cut a long one off or run
// past the card on a phone, and keeps a 44px touch target on a touchscreen.
// A held option looks as a disabled one does, and still takes focus, which a
// browser takes from a control that is disabled outright while it has it.
const OPTION = `h-auto whitespace-normal py-2 aria-disabled:pointer-events-none aria-disabled:opacity-50 ${COARSE_POINTER_TOUCH_TARGET}`;

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/**
 * A search that has stopped on one requirement nobody can meet, said plainly
 * to the person it is run for: the no first (`labels.headline`), then the
 * numbers (how many people were judged, how many can be sent), the
 * requirement that cut them, quoted, and one line of why. Under that, one
 * primary button with the change recommended, marked as the pick in words
 * (`labels.pick`), and up to three quieter ones.
 *
 * The host words the requirement, the reason and every option, and decides
 * what a pick does (`onPick`): the component holds no search. It names nobody
 * who was judged. Every option is a real button, 44px at least on a
 * touchscreen, that grows with its words; the alternatives sit side by side
 * where there is room and one under another on a phone. They are in a group
 * named by `labels.options`, and nothing is told by colour alone.
 *
 * The root is a region named by its heading, marked
 * `data-slot="sourcing-blocker-card"`, with `data-answered` once it offers
 * nothing.
 */
export function SourcingBlockerCard({
  agentName,
  judged,
  confirmed,
  requirement,
  reason,
  recommended,
  alternatives = [],
  onPick,
  held = false,
  headingLevel = 3,
  labels,
  ...props
}: SourcingBlockerCardProps) {
  const text = { ...sourcingBlockerLabels, ...labels };
  const headingId = useId();
  const [picking, setPicking] = useState(false);
  const others = alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES);
  const waiting = held || picking;

  const pick = (option: SourcingBlockerOption) => {
    if (!onPick || waiting) return;
    let result: unknown;
    try {
      result = onPick(option);
    } catch {
      // The host says what went wrong, where it shows everything else that fails.
      return;
    }
    if (result == null || typeof (result as PromiseLike<unknown>).then !== "function") return;
    setPicking(true);
    Promise.resolve(result).then(
      () => setPicking(false),
      () => setPicking(false),
    );
  };

  return (
    <Card
      role="region"
      data-slot="sourcing-blocker-card"
      data-answered={onPick ? undefined : ""}
      aria-labelledby={headingId}
      padding="lg"
      radius="xl"
      width="full"
      {...props}
    >
      <Stack gap="lg">
        <Heading id={headingId} level={headingLevel} spacing="none">
          {text.headline}
        </Heading>
        <Stack gap="sm">
          <Text data-slot="sourcing-blocker-counts">
            <Text as="span" variant="inherit" weight="semibold">{text.judged(judged)}, {text.confirmed(confirmed)}.</Text>
            {" "}
            {text.lead}
          </Text>
          <Card data-slot="sourcing-blocker-requirement" borderStyle="dashed" padding="sm" width="full">
            <Text as="blockquote" weight="semibold">“{requirement}”</Text>
          </Card>
          {shown(reason) ? <Text tone="muted">{reason}</Text> : null}
        </Stack>
        {onPick ? (
          <Stack role="group" aria-label={text.options} gap="sm" data-slot="sourcing-blocker-options">
            <Button
              type="button"
              variant="default"
              width="full"
              align="start"
              textAlign="start"
              data-option={recommended.id}
              data-recommended=""
              aria-disabled={waiting || undefined}
              className={`min-h-12 ${OPTION}`}
              onClick={() => pick(recommended)}
            >
              <Text as="span" variant="inherit" weight="medium" grow minWidth="zero">{recommended.label}</Text>
              <Badge as="span" variant="secondary" size="compact" shrink={false}>{text.pick(agentName)}</Badge>
            </Button>
            {others.length > 0 ? (
              // Side by side where there is room, one under another on a phone.
              <Grid columns={others.length as 1 | 2 | 3} gap="sm" responsive>
                {others.map((option) => (
                  <Button
                    key={option.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    width="full"
                    data-option={option.id}
                    aria-disabled={waiting || undefined}
                    className={`min-h-11 ${OPTION}`}
                    onClick={() => pick(option)}
                  >
                    {option.label}
                  </Button>
                ))}
              </Grid>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Card>
  );
}
