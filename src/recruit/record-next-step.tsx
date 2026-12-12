"use client";

import { Icon, type IconProps } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { AlarmClock, ArrowRight, Clock, Hourglass, Zap } from "lucide-react";
import type { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * How pressing a next step is: `now` (hot: do it now, such as a call while
 * they are reading your message), `overdue` (its time has passed), `due`
 * (it has a time still to come), `waiting` (the ball is in their court) or
 * `none` (a plain next step).
 */
export type RecordNextStepUrgency = "now" | "overdue" | "due" | "waiting" | "none";

/** How much room a RecordNextStep takes. */
export type RecordNextStepSize = "compact" | "default";

/** Host-owned wording for the next step's fixed parts. */
export interface RecordNextStepLabels {
  /**
   * Read before the step by a screen reader, so how pressing it is isn't
   * told by its colour and glyph alone. An empty word reads nothing, which
   * suits an urgency the step's own words already say ("Waiting for a
   * reply").
   */
  urgency: Record<RecordNextStepUrgency, string>;
}

export type RecordNextStepLabelOverrides = {
  urgency?: Partial<Record<RecordNextStepUrgency, string>>;
};

const DEFAULT_LABELS: RecordNextStepLabels = {
  urgency: { now: "Act now", overdue: "Overdue", due: "", waiting: "", none: "" },
};

const GLYPHS: Record<RecordNextStepUrgency, ElementType> = {
  now: Zap,
  overdue: AlarmClock,
  due: Clock,
  waiting: Hourglass,
  none: ArrowRight,
};

const GLYPH_TONES: Record<RecordNextStepUrgency, IconProps["tone"]> = {
  now: "warning",
  overdue: "destructive",
  due: "inherit",
  waiting: "muted",
  none: "muted",
};

/** The urgencies that ask for the eye: their words are set heavier. */
const EMPHASISED: ReadonlySet<RecordNextStepUrgency> = new Set(["now", "overdue"]);

export interface RecordNextStepProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /**
   * The step in words, already worded by the host: "Call now: opened the
   * link 2h ago", "Email due Thu 10:00", "Waiting for a reply".
   */
  step: ReactNode;
  /**
   * When it is due, already formatted, such as "Thu 10:00". Shown after the
   * step, muted. Leave it out when the step's words already say when.
   */
  due?: ReactNode;
  /** The due time as a machine-readable date, such as an ISO string: `due` is then a `time` element. */
  dueDateTime?: string;
  /** How pressing the step is, which picks its glyph and weight. Defaults to `none`. */
  urgency?: RecordNextStepUrgency;
  /** Replaces the urgency's glyph, as a component such as a lucide icon. */
  icon?: ElementType;
  /**
   * `compact` (the default) is one truncated line in small type, for a board
   * card. `default` is body-sized and wraps, for a detail pane.
   */
  size?: RecordNextStepSize;
  /** A control at the line's end, such as the host's Reschedule button. */
  action?: ReactNode;
  /**
   * The root element: a `div` (the default), or a `span` where the line sits
   * inside a button, such as a clickable card, whose content must be
   * phrasing content. Every part inside it is a `span` either way.
   */
  as?: "div" | "span";
  labels?: RecordNextStepLabelOverrides;
}

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/**
 * What to do next on a record, such as a lead or a person being reached, in
 * words, with how pressing it is: a glyph for its urgency, heavier words
 * for a step to do now or one that is overdue, and, for a screen reader, a
 * word for the urgency before it (`labels.urgency`), so the emphasis isn't
 * told by colour alone. An optional due time follows it, muted.
 *
 * The host words the step, decides its urgency and formats its time: the
 * component holds no clock. The root is marked
 * `data-slot="record-next-step"` with the urgency in `data-urgency`; it
 * holds only text unless the host passes an `action`, so it can sit inside
 * a clickable card.
 */
export function RecordNextStep({
  step,
  due,
  dueDateTime,
  urgency = "none",
  icon,
  size = "compact",
  action,
  as = "div",
  labels,
  ...props
}: RecordNextStepProps) {
  const word = labels?.urgency?.[urgency] ?? DEFAULT_LABELS.urgency[urgency];
  const compact = size === "compact";
  const emphasised = EMPHASISED.has(urgency);
  const Due = dueDateTime ? "time" : "span";
  const glyph = (
    <Icon icon={icon ?? GLYPHS[urgency]} size={compact ? "xs" : "sm"} tone={GLYPH_TONES[urgency]} filled={urgency === "now"} />
  );

  return (
    <Stack
      as={as}
      data-slot="record-next-step"
      data-urgency={urgency}
      direction="horizontal"
      gap="xs"
      align={compact ? "center" : "start"}
      minWidth="zero"
      {...props}
    >
      {compact ? (
        glyph
      ) : (
        // A box one line of the step's own text tall, with the glyph in its
        // middle: it sits on the first line however tall the theme's lines
        // are, and stays there when the step wraps.
        <Text as="span" size="sm" shrink={false} data-slot="record-next-step-glyph" className="inline-flex h-[1lh] items-center">
          {glyph}
        </Text>
      )}
      <Text
        as="span"
        display="block"
        grow
        minWidth="zero"
        size={compact ? "xs" : "sm"}
        weight={emphasised ? "semibold" : "normal"}
        tone={urgency === "waiting" || urgency === "none" ? "muted" : "inherit"}
        truncate={compact}
      >
        {word ? <span className="sr-only">{`${word}: `}</span> : null}
        {step}
        {shown(due) ? (
          <Text as="span" variant="inherit" tone="muted" weight="normal">
            <span aria-hidden> · </span>
            <Due {...(dueDateTime ? { dateTime: dueDateTime } : {})}>{due}</Due>
          </Text>
        ) : null}
      </Text>
      {shown(action) ? (
        <Stack as="span" direction="horizontal" align="center" shrink={false}>
          {action}
        </Stack>
      ) : null}
    </Stack>
  );
}
