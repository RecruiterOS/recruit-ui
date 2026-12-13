"use client";

import { Anchor } from "@epicbagel/saas-kit/primitives/anchor";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { CollapsibleSection } from "@epicbagel/saas-kit/primitives/collapsible-section";
import { CopyBlock } from "@epicbagel/saas-kit/primitives/copy-block";
import { CopyButton } from "@epicbagel/saas-kit/primitives/copy-button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { PersonAvatar } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Loader2, Pencil } from "lucide-react";
import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

import { CandidateHeaderActions } from "./candidate-header-actions";
import type { CandidateCoverImageSize, CandidateCoverSeed } from "./candidate-cover-header";
import { CandidateReviewActionRow } from "./candidate-review-action-row";
import { RecordReviewCard, type CandidateReviewFact } from "./candidate-review-card";
import type { LeadContactChannel, LeadContactChannelsLabels } from "./lead-header";
import { useLatestCall } from "./pending-action";
import {
  RecordNextStep,
  type RecordNextStepLabelOverrides,
  type RecordNextStepProps,
} from "./record-next-step";
import { COARSE_POINTER_TOUCH_TARGET, COARSE_POINTER_TOUCH_TARGETS_WITHIN } from "./touch-targets";

/** A long name, address or message breaks where it must, so it never widens its card. */
const WRAP = "[overflow-wrap:anywhere]";

/** A click inside a part that holds controls stays there: it never opens the card or reaches a clickable parent. */
const stay = (event: MouseEvent<HTMLElement>) => event.stopPropagation();

const isWebLink = (href: string) => /^https?:\/\//i.test(href);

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
  /**
   * A subject. With `email`, it is the email version's, folded under the
   * toggle with it. Without `email`, the draft is itself an email: the
   * subject is shown over the message, with a Copy of its own.
   */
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
  /** The card's accessible name as something to open, from the person's name. */
  openName: (name: string) => string;
  /** The label of the row saying what they are on: the job or deal and its stage. */
  about: ReactNode;
  /** The label of the row about the last contact. */
  lastContact: ReactNode;
  /** The heading over why to contact them now. */
  why: ReactNode;
  /** An icon link's accessible name and tooltip, from the channel's label and the person's name. */
  reach: (label: string, name: string) => string;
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
  /** The contact channels' wording: the icon links' group, and each Copy. */
  channels: Partial<LeadContactChannelsLabels>;
}

const CHANNEL_LABELS: LeadContactChannelsLabels = {
  group: "Contact",
  copy: (label) => `Copy ${label}`,
  copied: (label) => `Copied ${label}`,
  copyFailed: (label) => `Couldn't copy ${label}. Select it to copy it by hand.`,
};

const CARD_LABELS: RecordFollowUpCardLabels = {
  openName: (name) => `Open ${name}`,
  about: "On",
  lastContact: "Last contact",
  why: "Why now",
  reach: (label, name) => `${label}: ${name}`,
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

export interface RecordFollowUpCardProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "about" | "title" | "onClick"> {
  /** The person's name: the card's heading, and what the card is named for. */
  name: string;
  /** Their face. Left out, the kit PersonAvatar is drawn from `name` and `photoUrl`, at 40px. */
  avatar?: ReactNode;
  /** Their photo, for the default avatar. Without one it shows their initials. */
  photoUrl?: string | null;
  /**
   * The person's own cover, as media the host owns. Left out, the kit's
   * stock banner is drawn, as on a review card; `null` draws no cover.
   */
  cover?: ReactNode | null;
  /** Deals the stock banner its design, the same one every time: the person's id, say. Left out, the name is the seed. */
  coverSeed?: CandidateCoverSeed;
  /** The cover's size. `compact`, the default, caps it at 96px on a card wider than 384px. */
  coverSize?: CandidateCoverImageSize;
  /** Their title and company, in a line, such as "VP Sales at Northwind Example". */
  headline?: string;
  /** What they are on: the job or deal, its stage, and how many more. A row of the details. */
  about?: ReactNode;
  /** Why to contact them now, with how pressing it is: `RecordNextStep`'s display values. */
  reason: RecordFollowUpReason;
  /** The last contact when it is not among `messages`, such as "Marked as contacted, last quarter". A row of the details. */
  lastContact?: ReactNode;
  /** More rows of the details, after the two above and before the contact details: a location, an owner. */
  facts?: readonly CandidateReviewFact[];
  /** The last things said, newest first, under the reason. The host passes as many as it wants shown (usually two). */
  messages?: readonly RecordFollowUpMessage[];
  /**
   * The ways to reach them. One with an `href` is an icon link in the
   * header; one with a `value` (an address, a number) is also a row of the
   * details, with a Copy when it has `copyText`.
   */
  channels?: readonly LeadContactChannel[];
  /** A drafted message to copy, with an email version if there is one. */
  draft?: RecordFollowUpDraft;
  /** The host's quieter buttons for this person, such as Set next step and Skip, at the far end of the foot. */
  actions?: ReactNode;
  /** The host's one-tap logging, such as `RecordQuickActions`: the foot's main buttons. */
  log?: ReactNode;
  /**
   * Once the person is dealt with (a contact logged, a skip): shown in place
   * of the draft, the actions and the logging, such as "Logged a call" with
   * a `RecordActivityUndo`. The card is then marked `data-done`.
   */
  notice?: ReactNode;
  /** Opens the person or the deal, from a press anywhere on the card that is not on a control. */
  onOpen?: () => void;
  /**
   * The name heading's level, 3 by default, to fit the page's outline. It
   * keeps the same size at every level.
   */
  titleLevel?: 2 | 3 | 4 | 5;
  labels?: Partial<RecordFollowUpCardLabels>;
}

/**
 * One person a recruiter should contact today, and why, laid out as a
 * review card is (`RecordReviewCard`), so a to-do list reads like every
 * other list of people: the cover, their face, name and headline with icon
 * links to reach them (`CandidateHeaderActions`); the details as rows
 * (what they are on, the last contact, the host's own `facts`, each address
 * or number with a Copy); why to contact them now, with how pressing it is
 * (`RecordNextStep`) and the last things said under it; a drafted message
 * to copy, with its email version folded under it; and at the foot the
 * host's controls (`CandidateReviewActionRow`): its one-tap logging (`log`)
 * first, its quieter buttons (`actions`) at the far end. Once the person is
 * dealt with, the host's `notice` takes the place of the draft and the
 * controls. Every part but the name and the reason is optional and shows
 * only when given.
 *
 * The host owns the list, who is on it and why, every word and date, the
 * draft and what each control does: the card holds no state of its own
 * beyond its Copy buttons and the email version's toggle. With `onOpen`, a
 * press anywhere on the card that is not on a control opens the person, and
 * a keyboard reaches the same through the card's own button, named "Open"
 * and the person. A long name, address or message wraps inside the card.
 * Every control is at least 44px tall on a coarse pointer (a touchscreen),
 * the host's included, and a click on a control inside the card never
 * opens the card or reaches a clickable parent.
 *
 * The root is an `article` named by the person and marked
 * `data-slot="record-follow-up-card"`, with the reason's urgency in
 * `data-urgency` and `data-done` once there is a `notice`. The reason is
 * `RecordNextStep`'s own `record-next-step`, the last things said a list
 * marked `record-follow-up-messages`, the draft `record-follow-up-draft`, and the
 * notice, the actions and the logging `record-follow-up-notice`,
 * `record-follow-up-actions` and `record-follow-up-log`. A row of contact
 * details is `record-follow-up-channel`, with the channel's `kind` in
 * `data-channel`.
 */
export function RecordFollowUpCard({
  name,
  avatar,
  photoUrl,
  cover,
  coverSeed,
  coverSize = "compact",
  headline,
  about,
  reason,
  lastContact,
  facts = [],
  messages = [],
  channels = [],
  draft,
  actions,
  log,
  notice,
  onOpen,
  titleLevel = 3,
  labels,
  ...props
}: RecordFollowUpCardProps) {
  const text = { ...CARD_LABELS, ...labels };
  const channelText = { ...CHANNEL_LABELS, ...text.channels };
  // What the last Copy did, said once. A new object each time, so the same
  // words are said again when the same channel is copied again.
  const [said, setSaid] = useState<{ words: string; count: number } | null>(null);
  const done = shown(notice);

  const reachable = channels.filter((channel) => channel.href);
  const rows: CandidateReviewFact[] = [
    ...(shown(about) ? [{ label: text.about, value: <span className={WRAP}>{about}</span> }] : []),
    ...(shown(lastContact) ? [{ label: text.lastContact, value: <span className={WRAP}>{lastContact}</span> }] : []),
    ...facts,
    ...channels
      .filter((channel) => shown(channel.value))
      .map((channel) => {
        const external = channel.external ?? (channel.href ? isWebLink(channel.href) : false);
        return {
          label: channel.label,
          value: (
            <Stack
              data-slot="record-follow-up-channel"
              data-channel={channel.kind}
              direction="horizontal"
              gap="xs"
              align="center"
              justify="between"
              minWidth="zero"
              onClick={stay}
            >
              {channel.href ? (
                <Anchor
                  href={channel.href}
                  variant="text"
                  className={`min-w-0 ${WRAP}`}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {channel.value}
                </Anchor>
              ) : (
                <span className={`min-w-0 ${WRAP}`}>{channel.value}</span>
              )}
              {channel.copyText ? (
                <CopyButton
                  text={channel.copyText}
                  size="icon-sm"
                  variant="ghost"
                  shrink
                  aria-label={channelText.copy(channel.label)}
                  title={channelText.copy(channel.label)}
                  className={COARSE_POINTER_TOUCH_TARGET}
                  onCopied={(success) =>
                    setSaid((current) => ({
                      words: success ? channelText.copied(channel.label) : channelText.copyFailed(channel.label),
                      count: (current?.count ?? 0) + 1,
                    }))
                  }
                />
              ) : null}
            </Stack>
          ),
        };
      }),
  ];

  const controls = done ? (
    <CandidateReviewActionRow isolateClicks>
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
    </CandidateReviewActionRow>
  ) : draft || shown(actions) || shown(log) ? (
    <>
      {draft ? (
        // The card's inset is the section's; the draft inside it has none of its own,
        // so its title, its Copy and its email version share one left edge.
        <PanelSection
          padding="none"
          paddingX="lg"
          paddingTop="md"
          paddingBottom="md"
          // The foot under it draws no rule of its own inside this card, so the draft ends on one.
          border={shown(actions) || shown(log) ? "bottom" : "none"}
          onClick={stay}
        >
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
            {/* A draft that is itself an email: its subject first, as it is typed first. */}
            {draft.subject && !draft.email ? (
              <CopyBlock text={draft.subject} label={text.copySubject} copiedLabel={text.copied} emphasis="quiet" />
            ) : null}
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
        </PanelSection>
      ) : null}
      {shown(actions) || shown(log) ? (
        <CandidateReviewActionRow
          isolateClicks
          // With logging, the host's other buttons sit at the far end, as "Decide later" does beside Yes and No.
          trailing={
            shown(log) && shown(actions) ? (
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
            ) : undefined
          }
        >
          {shown(log) ? (
            <Stack data-slot="record-follow-up-log" gap="sm" minWidth="zero" className={COARSE_POINTER_TOUCH_TARGETS_WITHIN}>
              {log}
            </Stack>
          ) : (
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
          )}
        </CandidateReviewActionRow>
      ) : null}
    </>
  ) : undefined;

  return (
    <RecordReviewCard
      data-slot="record-follow-up-card"
      data-urgency={reason.urgency ?? "none"}
      data-done={done || undefined}
      aria-label={name}
      {...props}
      name={<span className={WRAP}>{name}</span>}
      titleLevel={titleLevel}
      avatar={shown(avatar) ? avatar : <PersonAvatar name={name} photoUrl={photoUrl} size={40} decorative />}
      cover={cover}
      coverSeed={coverSeed ?? name}
      coverSize={coverSize}
      headline={headline ? <span className={WRAP}>{headline}</span> : undefined}
      headerActions={
        reachable.length > 0 ? (
          // Quiet glyphs, as a review card's header has: a link each, named for the channel and the person.
          <CandidateHeaderActions role="group" aria-label={channelText.group}>
            {reachable.map((channel, index) => {
              const external = channel.external ?? isWebLink(channel.href!);
              const label = text.reach(channel.label, name);
              return (
                // Two channels can share a kind (two phone numbers), so the position keys them.
                <Button key={`${index}:${channel.kind}`} asChild variant="quiet" size="icon-sm" shrink className={COARSE_POINTER_TOUCH_TARGET}>
                  <Anchor
                    href={channel.href}
                    data-channel={channel.kind}
                    title={label}
                    aria-label={label}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={stay}
                  >
                    <Icon icon={channel.icon} size="md" />
                  </Anchor>
                </Button>
              );
            })}
          </CandidateHeaderActions>
        ) : undefined
      }
      facts={rows}
      // The details here are words, and some run to a second line: each starts on one edge beside its label.
      factsLayout="columns"
      insight={{
        label: text.why,
        value: (
          <Stack gap="md" minWidth="zero">
            <RecordNextStep size="default" {...reason} labels={text.reason} />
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
            <span role="status" className="sr-only">
              {said ? <span key={said.count}>{said.words}</span> : null}
            </span>
          </Stack>
        ),
      }}
      actions={controls}
      // The host isn't handed the click.
      onSelect={onOpen ? () => onOpen() : undefined}
      selectLabel={text.openName(name)}
    />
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
