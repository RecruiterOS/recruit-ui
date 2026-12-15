"use client";

import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { Eyebrow } from "@epicbagel/saas-kit/primitives/eyebrow";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading, type HeadingLevel } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Check } from "lucide-react";
import { useId, useState, type HTMLAttributes, type ReactNode } from "react";

import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/** One answer to a blocked search: a button the reader can pick. */
export interface SourcingBlockerOption {
  /** Tells the option from the others, and tells the host which was picked. */
  id: string;
  /** The button's words, already worded by the host: "Remove it, send me the 13". */
  label: ReactNode;
}

/** A blocker the reader has answered, as the card says it once it offers nothing more. */
export interface SourcingBlockerResolution {
  /** What was done, in a few words: "Must-have removed". */
  label: ReactNode;
  /**
   * Takes the answer back. While a promise it returns is pending the control
   * is held. Without it the line says what was done and offers nothing.
   */
  onUndo?: () => unknown;
}

/** Host-owned wording for the card's fixed parts. */
export interface SourcingBlockerLabels {
  /** The label over the requirement, in the reader's terms. */
  requirement: ReactNode;
  /** The accessible name of the options, as a group. */
  options: string;
  /** The control that takes an answer back. */
  undo: ReactNode;
}

export const sourcingBlockerLabels: Readonly<SourcingBlockerLabels> = Object.freeze({
  requirement: "Your must-have",
  options: "Your answer",
  undo: "Undo",
});

/** The most alternatives the card offers beside the recommended one. */
export const SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;

export interface SourcingBlockerCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * The question the blocker puts to the reader, with its number, already
   * worded by the host: "Remove this must-have? It's blocking 13 strong
   * people." It names nobody.
   */
  headline: ReactNode;
  /** The requirement in the way, in the brief's own words, under `labels.requirement`. */
  requirement: ReactNode;
  /** A line or two on why it can't be met, and what keeping it means. */
  reason?: ReactNode;
  /** The change whoever ran the search recommends: the card's primary button. */
  recommended: SourcingBlockerOption;
  /** Other answers, such as keeping the requirement: quieter buttons beside it. The first three show. */
  alternatives?: readonly SourcingBlockerOption[];
  /**
   * Takes the option the reader picked. While a promise it returns is
   * pending every option is held. Without it the card states the blocker
   * and offers nothing.
   */
  onPick?: (option: SourcingBlockerOption) => unknown;
  /** Holds every control, such as while a reply is already on its way. */
  held?: boolean;
  /**
   * The reader has answered: the card gives way to one quiet line saying
   * what was done, with Undo where the host can take it back.
   */
  resolution?: SourcingBlockerResolution;
  /** The heading's level: 3 by default, under a page's h1 and a thread's h2. */
  headingLevel?: HeadingLevel;
  labels?: Partial<SourcingBlockerLabels>;
}

// A control takes its words' height rather than cut a long one off or run
// past the card on a phone, and keeps a 44px touch target on a touchscreen.
// A held control looks as a disabled one does, and still takes focus, which a
// browser takes from a control that is disabled outright while it has it.
const HELD = "aria-disabled:pointer-events-none aria-disabled:opacity-50";
const OPTION = `h-auto min-h-11 whitespace-normal py-2 ${HELD} ${COARSE_POINTER_TOUCH_TARGET}`;

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/** Runs a host callback, and says whether a promise it returned is still pending. */
function useHeldWhile() {
  const [pending, setPending] = useState(false);
  const run = (action: () => unknown) => {
    if (pending) return;
    let result: unknown;
    try {
      result = action();
    } catch {
      // The host says what went wrong, where it shows everything else that fails.
      return;
    }
    if (result == null || typeof (result as PromiseLike<unknown>).then !== "function") return;
    setPending(true);
    Promise.resolve(result).then(
      () => setPending(false),
      () => setPending(false),
    );
  };
  return { pending, run };
}

/**
 * A search that has stopped on one requirement nobody can meet, put to the
 * person it is run for as a question they can answer in one tap: the
 * question as its heading (`headline`, with the number of people it is
 * about), the requirement in its own labelled box, a line or two of why,
 * then the recommended change as the primary button with the alternatives
 * beside it, one under another on a phone.
 *
 * Once the reader has answered (`resolution`), the card gives way to one
 * quiet line saying what was done, led by a tick and the words, never colour
 * alone, with Undo while the host can still take it back.
 *
 * The host words the headline, the requirement, the reason and every option,
 * and decides what a pick and an undo do: the component holds no search, and
 * names nobody. Every control is a real button, 44px at least on a
 * touchscreen, that grows with its words; the options are in a group named
 * by `labels.options`.
 *
 * The root is marked `data-slot="sourcing-blocker-card"`: a region named by
 * its heading while it asks, with `data-answered` once it offers nothing and
 * `data-resolved` once it shows what was done.
 */
export function SourcingBlockerCard({
  headline,
  requirement,
  reason,
  recommended,
  alternatives = [],
  onPick,
  held = false,
  resolution,
  headingLevel = 3,
  labels,
  ...props
}: SourcingBlockerCardProps) {
  const text = { ...sourcingBlockerLabels, ...labels };
  const headingId = useId();
  const { pending, run } = useHeldWhile();
  const waiting = held || pending;

  if (resolution) {
    const undo = resolution.onUndo;
    return (
      <Card data-slot="sourcing-blocker-card" data-resolved="" surface="muted" padding="sm" width="full" {...props}>
        <Stack direction="horizontal" gap="sm" align="center" justify="between">
          <Stack direction="horizontal" gap="sm" align="center" minWidth="zero">
            <Icon icon={Check} size="sm" tone="primary" />
            <Text as="span" size="sm" weight="medium">{resolution.label}</Text>
          </Stack>
          {undo ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              shrink={false}
              aria-disabled={waiting || undefined}
              className={`${HELD} ${COARSE_POINTER_TOUCH_TARGET}`}
              onClick={() => { if (!waiting) run(undo); }}
            >
              {text.undo}
            </Button>
          ) : null}
        </Stack>
      </Card>
    );
  }

  const options = [recommended, ...alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES)];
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
          {headline}
        </Heading>
        <Card data-slot="sourcing-blocker-requirement" surface="muted" padding="sm" width="full">
          <Stack gap="xs">
            <Eyebrow size="sm">{text.requirement}</Eyebrow>
            <Text as="blockquote" weight="medium">{requirement}</Text>
          </Stack>
        </Card>
        {shown(reason) ? <Text size="sm" tone="muted">{reason}</Text> : null}
        {onPick ? (
          // Side by side where there is room, one under another on a phone.
          <Grid
            role="group"
            aria-label={text.options}
            data-slot="sourcing-blocker-options"
            columns={options.length as 1 | 2 | 3 | 4}
            gap="sm"
            responsive
          >
            {options.map((option, index) => (
              <Button
                key={option.id}
                type="button"
                variant={index === 0 ? "default" : "outline"}
                size="sm"
                width="full"
                data-option={option.id}
                data-recommended={index === 0 ? "" : undefined}
                aria-disabled={waiting || undefined}
                className={OPTION}
                onClick={() => { if (!waiting) run(() => onPick(option)); }}
              >
                {option.label}
              </Button>
            ))}
          </Grid>
        ) : null}
      </Stack>
    </Card>
  );
}
