"use client";

import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { CollapsibleSection } from "@epicbagel/saas-kit/primitives/collapsible-section";
import { CopyBlock } from "@epicbagel/saas-kit/primitives/copy-block";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PersonAvatar } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Loader2, Pencil } from "lucide-react";
import { useId, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

import {
  LeadContactChannels,
  type LeadContactChannel,
  type LeadContactChannelsLabels,
} from "./lead-header";
import { useLatestCall } from "./pending-action";
import {
  RecordNextStep,
  type RecordNextStepLabelOverrides,
  type RecordNextStepProps,
} from "./record-next-step";
import { COARSE_POINTER_TOUCH_TARGET, COARSE_POINTER_TOUCH_TARGETS_WITHIN } from "./touch-targets";

/** A long name, address or message breaks where it must, so it never widens its card. */
const WRAP = "[overflow-wrap:anywhere]";

/** What a click must land in to count as a click on a control, not on the card. */
const CONTROL = "button, a, input, select, textarea, summary, label, [role='button'], [role='link']";

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/** One of the last things said with a person, already worded by the host. */
export interface RecordFollowUpMessage {
  /** Unique within the card; the row's React key. */
  id: string;
  /** What it was and which way it went, such as "LinkedIn message from them" (`recordTouchTitle` gives it). */
  label: string;
  /** When, already formatted, or a node such as `RelativeDate`. */
  when?: ReactNode;
  /** What was said, kept as written and cut to four lines. */
  body?: string;
}

/** A message drafted to a person, ready to copy. */
export interface RecordFollowUpDraft {
  /** Whose draft it is, such as "Your draft" or "Draft by your agent". */
  title: ReactNode;
  /** When it was written, already formatted, or a node such as `RelativeDate`. */
  when?: ReactNode;
  /** The message, shown whole over its Copy. */
  message: string;
  /** The subject of the email version. Shown only with `email`. */
  subject?: string;
  /** The same message as an email, folded under "Email version" with a Copy of its own. */
  email?: string;
  /** Called by "Edit draft". Left out, there is no edit button. */
  onEdit?: () => void;
}

/** Why to contact a person now: `RecordNextStep`'s display values. */
export type RecordFollowUpReason = Pick<RecordNextStepProps, "step" | "urgency" | "due" | "dueDateTime" | "icon">;

/** Host-owned wording for the follow-up card's fixed parts. */
export interface RecordFollowUpCardLabels {
  /** The Open button's words. */
  open: ReactNode;
  /** The Open button's accessible name, from the person's name. */
  openName: (name: string) => string;
  /** The list of the last things said, for a screen reader. */
  messages: string;
  /** The draft's edit button. */
  editDraft: ReactNode;
  /** The Copy under the drafted message. */
  copyMessage: ReactNode;
  /** Any Copy once its text is on the clipboard. */
  copied: ReactNode;
  /** The toggle over the draft's email version. */
  emailVersion: ReactNode;
  /** The Copy under the email version's subject. */
  copySubject: ReactNode;
  /** The Copy under the email version's body. */
  copyEmail: ReactNode;
  /** The reason's wording, passed to `RecordNextStep`. */
  reason: RecordNextStepLabelOverrides;
  /** The contact channels' wording, passed to `LeadContactChannels`. */
  channels: Partial<LeadContactChannelsLabels>;
}

const CARD_LABELS: RecordFollowUpCardLabels = {
  open: "Open",
  openName: (name) => `Open ${name}`,
  messages: "Last messages",
  editDraft: "Edit draft",
  copyMessage: "Copy message",
  copied: "Copied",
  emailVersion: "Email version",
  copySubject: "Copy subject",
  copyEmail: "Copy email",
  reason: {},
  channels: {},
};

export interface RecordFollowUpCardProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "about"> {
  /** The person's name: the card's heading, and what its Open button is named for. */
  name: string;
  /** Their face. Left out, the kit PersonAvatar is drawn from `name` and `photoUrl`, at 40px. */
  avatar?: ReactNode;
  /** Their photo, for the default avatar. Without one it shows their initials. */
  photoUrl?: string | null;
  /** Their title and company, in a line, such as "VP Sales at Northwind Example". */
  headline?: string;
  /** What they are on, in a line: the job or deal, its stage, and how many more. */
  about?: ReactNode;
  /** Why to contact them now, with how pressing it is: `RecordNextStep`'s display values. */
  reason: RecordFollowUpReason;
  /** A muted line about the last contact when it is not among `messages`. */
  lastContact?: ReactNode;
  /** The last things said, newest first. The host passes as many as it wants shown (usually two). */
  messages?: readonly RecordFollowUpMessage[];
  /** The ways to reach them: `LeadContactChannels`' values. */
  channels?: readonly LeadContactChannel[];
  /** A drafted message to copy, with an email version if there is one. */
  draft?: RecordFollowUpDraft;
  /** The host's buttons for this person, such as Set next step, Write a draft and Skip. */
  actions?: ReactNode;
  /** The host's one-tap logging, such as `RecordQuickActions`. */
  log?: ReactNode;
  /**
   * Once the person is dealt with (a contact logged, a skip): shown in place
   * of the draft, the actions and the logging, such as "Logged a call" with
   * a `RecordActivityUndo`. The card is then marked `data-done`.
   */
  notice?: ReactNode;
  /** Opens the person or the deal. Left out, there is no Open button. */
  onOpen?: () => void;
  /**
   * The name heading's level, 3 by default, to fit the page's outline. It
   * keeps the same size at every level.
   */
  titleLevel?: 2 | 3 | 4 | 5;
  labels?: Partial<RecordFollowUpCardLabels>;
}

/**
 * One person a recruiter should contact today, and why, as a card on a
 * to-do list: who they are and what they are on, the reason with how
 * pressing it is (`RecordNextStep`), the last things said, the ways to reach
 * them (`LeadContactChannels`), a drafted message to copy, with its email
 * version folded under it, and the host's own controls: its buttons
 * (`actions`) and its one-tap logging (`log`). Once the person is dealt
 * with, the host's `notice` takes the place of the draft and the controls.
 * Every part but the name and the reason is optional and shows only when
 * given.
 *
 * The host owns the list, who is on it and why, every word and date, the
 * draft and what each control does: the card holds no state of its own
 * beyond its Copy buttons and the email version's toggle. A long name,
 * address or message wraps inside the card. Every control is at least 44px
 * tall on a coarse pointer (a touchscreen), the host's included, and a
 * click on a control inside the card never reaches the card's own `onClick`
 * or a clickable parent.
 *
 * The root is an `article` named by the person and marked
 * `data-slot="record-follow-up-card"`, with the reason's urgency in
 * `data-urgency` and `data-done` once there is a `notice`; the card inside
 * it is the kit's Card, which keeps its own `data-slot`. The last things
 * said are a list marked `data-slot="record-follow-up-messages"`, the draft
 * `record-follow-up-draft`, and the notice, the actions and the logging
 * `record-follow-up-notice`, `record-follow-up-actions` and
 * `record-follow-up-log`; the two lines of the host's own words are
 * `record-follow-up-about` and `record-follow-up-last-contact`.
 */
export function RecordFollowUpCard({
  name,
  avatar,
  photoUrl,
  headline,
  about,
  reason,
  lastContact,
  messages = [],
  channels = [],
  draft,
  actions,
  log,
  notice,
  onOpen,
  titleLevel = 3,
  labels,
  onClick,
  ...props
}: RecordFollowUpCardProps) {
  const text = { ...CARD_LABELS, ...labels };
  const nameId = useId();
  const done = shown(notice);

  return (
    <Stack
      as="article"
      data-slot="record-follow-up-card"
      data-urgency={reason.urgency ?? "none"}
      data-done={done || undefined}
      aria-labelledby={nameId}
      gap="none"
      minWidth="zero"
      {...props}
      onClick={(event: MouseEvent<HTMLElement>) => {
        // A click on a control stays with it: Copy and the email toggle are
        // the kit's, and the actions the host's, so it is stopped here once.
        const control = event.target instanceof Element ? event.target.closest(CONTROL) : null;
        if (control && control !== event.currentTarget && event.currentTarget.contains(control)) {
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      }}
    >
      <Card padding="lg">
        <Stack gap="md" minWidth="zero">
          <Stack direction="horizontal" justify="between" align="start" gap="sm" minWidth="zero">
            <Stack direction="horizontal" gap="sm" align="start" minWidth="zero">
              {shown(avatar) ? avatar : <PersonAvatar name={name} photoUrl={photoUrl} size={40} decorative />}
              <Stack gap="xs" minWidth="zero">
                <Heading id={nameId} level={4} as={`h${titleLevel}`} className={WRAP}>
                  {name}
                </Heading>
                {headline ? (
                  <Text size="sm" tone="muted" className={WRAP}>
                    {headline}
                  </Text>
                ) : null}
                {shown(about) ? (
                  <Text size="sm" className={WRAP} data-slot="record-follow-up-about">
                    {about}
                  </Text>
                ) : null}
              </Stack>
            </Stack>
            {onOpen ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                // The kit button's `shrink` keeps its width: the name gives way, not Open.
                shrink
                aria-label={text.openName(name)}
                className={COARSE_POINTER_TOUCH_TARGET}
                onClick={() => onOpen()}
              >
                {text.open}
              </Button>
            ) : null}
          </Stack>

          <RecordNextStep size="default" {...reason} labels={text.reason} />

          {shown(lastContact) ? (
            <Text size="sm" tone="muted" className={WRAP} data-slot="record-follow-up-last-contact">
              {lastContact}
            </Text>
          ) : null}

          {messages.length > 0 ? (
            <Stack as="ul" data-slot="record-follow-up-messages" aria-label={text.messages} gap="md" minWidth="zero">
              {messages.map((message) => (
                <Stack as="li" key={message.id} gap="xs" minWidth="zero">
                  <Text size="sm" tone="muted" className={WRAP}>
                    {message.label}
                    {shown(message.when) ? (
                      <>
                        <span aria-hidden> · </span>
                        {message.when}
                      </>
                    ) : null}
                  </Text>
                  {message.body ? (
                    <Text size="sm" whitespace="pre-wrap" className={`line-clamp-4 ${WRAP}`}>
                      {message.body}
                    </Text>
                  ) : null}
                </Stack>
              ))}
            </Stack>
          ) : null}

          {channels.length > 0 ? <LeadContactChannels channels={channels} labels={text.channels} /> : null}

          {done ? (
            <Stack
              data-slot="record-follow-up-notice"
              direction="horizontal"
              gap="sm"
              align="center"
              wrap
              minWidth="zero"
              textSize="sm"
              className={`${WRAP} ${COARSE_POINTER_TOUCH_TARGETS_WITHIN}`}
            >
              {notice}
            </Stack>
          ) : (
            <>
              {draft ? (
                <Stack data-slot="record-follow-up-draft" gap="sm" minWidth="zero" className={WRAP}>
                  <Stack direction="horizontal" justify="between" align="center" gap="sm" wrap minWidth="zero">
                    <Text size="sm" weight="medium" minWidth="zero">
                      {draft.title}
                      {shown(draft.when) ? (
                        <>
                          <span aria-hidden> · </span>
                          {draft.when}
                        </>
                      ) : null}
                    </Text>
                    {draft.onEdit ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className={COARSE_POINTER_TOUCH_TARGET}
                        onClick={() => draft.onEdit?.()}
                      >
                        <Icon icon={Pencil} size="sm" />
                        {text.editDraft}
                      </Button>
                    ) : null}
                  </Stack>
                  <CopyBlock text={draft.message} label={text.copyMessage} copiedLabel={text.copied} emphasis="primary" />
                  {draft.email ? (
                    <CollapsibleSection
                      title={text.emailVersion}
                      density="compact"
                      inset="none"
                      triggerClassName={COARSE_POINTER_TOUCH_TARGET}
                    >
                      {draft.subject ? (
                        <CopyBlock text={draft.subject} label={text.copySubject} copiedLabel={text.copied} emphasis="quiet" />
                      ) : null}
                      <CopyBlock text={draft.email} label={text.copyEmail} copiedLabel={text.copied} emphasis="quiet" />
                    </CollapsibleSection>
                  ) : null}
                </Stack>
              ) : null}
              {shown(actions) ? (
                <Stack
                  data-slot="record-follow-up-actions"
                  direction="horizontal"
                  gap="sm"
                  align="center"
                  wrap
                  minWidth="zero"
                  className={COARSE_POINTER_TOUCH_TARGETS_WITHIN}
                >
                  {actions}
                </Stack>
              ) : null}
              {shown(log) ? (
                <Stack data-slot="record-follow-up-log" gap="sm" minWidth="zero" className={COARSE_POINTER_TOUCH_TARGETS_WITHIN}>
                  {log}
                </Stack>
              ) : null}
            </>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}

/** One thing to do about someone who has not answered, such as "Bump once more" or "Let it go". */
export interface RecordFollowUpChoice {
  /** Tells the choice from the others. Marks its button `data-choice`. */
  id: string;
  /** The button's words. */
  label: string;
  /**
   * Runs the choice. A returned promise holds every button on the row, with
   * a spinner on this one, until it settles; a rejected one shows an error
   * line under the row.
   */
  onSelect: () => unknown;
  /** The one to prefer: drawn as the default button, the rest outlined. */
  isSuggested?: boolean;
  disabled?: boolean;
}

/** Host-owned wording for a follow-up row's fixed parts. */
export interface RecordFollowUpRowLabels {
  /**
   * A choice's accessible name, from its words and the person's name, so two
   * rows' buttons aren't told apart by position alone.
   */
  choiceName: (label: string, name: string) => string;
  /**
   * Shown under the row when a choice fails: a line, or a function given
   * what `onSelect` rejected with.
   */
  failed: ReactNode | ((cause: unknown) => ReactNode);
}

const ROW_LABELS: RecordFollowUpRowLabels = {
  choiceName: (label, name) => `${label}: ${name}`,
  failed: "That didn't save. Try again.",
};

export interface RecordFollowUpRowProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The person's name, on the row's first line. It names the row's buttons. */
  name: string;
  /** Their company, after the name on its line. */
  company?: ReactNode;
  /** A muted line under the name, such as "Head of Sales · 2 messages, no reply · last 9 days ago". */
  detail?: ReactNode;
  /** What can be done, in order, a button each. Usually two, one of them suggested. */
  choices: readonly RecordFollowUpChoice[];
  /** A rule over the row, with room under it, for rows listed one under another. Defaults to `top`. */
  border?: "top" | "none";
  /** The root element: a `div` (the default), or an `li` in the host's own list. */
  as?: "div" | "li";
  labels?: Partial<RecordFollowUpRowLabels>;
}

/**
 * Someone who has not answered, in a line, with the choices about them: who
 * they are and where, a muted line of context, and a button for each
 * choice, the suggested one drawn as the default button and the rest
 * outlined. The row wraps: on a phone the buttons sit under the name. With
 * `border="top"`, the default, a rule and a little room sit over the row;
 * the host's list sets the gap under it.
 *
 * The host owns the choices and what each does. One that returns a promise
 * holds every button on the row, with a spinner on the one chosen, until it
 * settles; one that rejects, or throws, says so under the row. Every button
 * is at least 44px square on a coarse pointer (a touchscreen), is named for
 * the person as well as the choice, and its click never reaches a
 * surrounding clickable parent.
 *
 * The root is marked `data-slot="record-follow-up-row"`, and is `aria-busy`
 * while a choice is saving; each button carries its choice in `data-choice`
 * and `data-suggested` on the suggested one.
 */
export function RecordFollowUpRow({
  name,
  company,
  detail,
  choices,
  border = "top",
  as = "div",
  labels,
  ...props
}: RecordFollowUpRowProps) {
  const text = { ...ROW_LABELS, ...labels };
  const { pendingArgs, failure, run } = useLatestCall((choice: RecordFollowUpChoice) => choice.onSelect());
  const pendingId = pendingArgs ? pendingArgs[0].id : null;
  const busy = pendingArgs !== null;

  return (
    <Stack
      as={as}
      data-slot="record-follow-up-row"
      aria-busy={busy || undefined}
      gap="xs"
      minWidth="zero"
      border={border === "top" ? "top" : "none"}
      paddingTop={border === "top" ? "md" : "none"}
      {...props}
    >
      <Stack direction="horizontal" justify="between" align="center" gap="sm" wrap minWidth="zero">
        <Stack gap="xs" minWidth="zero" grow className="basis-60">
          <Text size="sm" weight="semibold" className={WRAP}>
            {name}
            {shown(company) ? (
              <>
                <span aria-hidden> · </span>
                {company}
              </>
            ) : null}
          </Text>
          {shown(detail) ? (
            <Text size="sm" tone="muted" className={WRAP}>
              {detail}
            </Text>
          ) : null}
        </Stack>
        {choices.length > 0 ? (
          <Stack direction="horizontal" gap="sm" align="center" wrap minWidth="zero">
            {choices.map((choice) => {
              const pending = pendingId === choice.id;
              return (
                <Button
                  key={choice.id}
                  type="button"
                  size="sm"
                  variant={choice.isSuggested ? "default" : "outline"}
                  data-choice={choice.id}
                  data-suggested={choice.isSuggested || undefined}
                  disabled={choice.disabled || busy}
                  aria-busy={pending || undefined}
                  aria-label={text.choiceName(choice.label, name)}
                  className={COARSE_POINTER_TOUCH_TARGET}
                  onClick={(event: MouseEvent<HTMLButtonElement>) => {
                    event.stopPropagation();
                    run(choice);
                  }}
                >
                  {pending ? <Icon icon={Loader2} size="sm" spin /> : null}
                  {choice.label}
                </Button>
              );
            })}
          </Stack>
        ) : null}
      </Stack>
      {failure ? (
        <Text size="xs" tone="destructive" role="alert">
          {typeof text.failed === "function" ? text.failed(failure.cause) : text.failed}
        </Text>
      ) : null}
    </Stack>
  );
}
