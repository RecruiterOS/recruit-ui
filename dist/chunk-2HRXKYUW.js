import {
  RecordNextStep
} from "./chunk-D3JUBHWZ.js";
import {
  RecordReviewCard
} from "./chunk-TVTPSWSW.js";
import {
  CandidateHeaderActions
} from "./chunk-KRVXD6GZ.js";
import {
  COARSE_POINTER_TOUCH_TARGET,
  COARSE_POINTER_TOUCH_TARGETS_WITHIN
} from "./chunk-YKEE5RQG.js";
import {
  CandidateReviewActionRow
} from "./chunk-M45GWMJ5.js";
import {
  useLatestCall
} from "./chunk-WMD6M2IP.js";

// src/recruit/record-follow-up.tsx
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
import { useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var WRAP = "[overflow-wrap:anywhere]";
var stay = (event) => event.stopPropagation();
var isWebLink = (href) => /^https?:\/\//i.test(href);
function shown(node) {
  return node != null && node !== false && node !== "";
}
var CHANNEL_LABELS = {
  group: "Contact",
  copy: (label) => `Copy ${label}`,
  copied: (label) => `Copied ${label}`,
  copyFailed: (label) => `Couldn't copy ${label}. Select it to copy it by hand.`
};
var CARD_LABELS = {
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
  channels: {}
};
function RecordFollowUpCard({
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
}) {
  const text = { ...CARD_LABELS, ...labels };
  const channelText = { ...CHANNEL_LABELS, ...text.channels };
  const [said, setSaid] = useState(null);
  const done = shown(notice);
  const reachable = channels.filter((channel) => channel.href);
  const rows = [
    ...shown(about) ? [{ label: text.about, value: /* @__PURE__ */ jsx("span", { className: WRAP, children: about }) }] : [],
    ...shown(lastContact) ? [{ label: text.lastContact, value: /* @__PURE__ */ jsx("span", { className: WRAP, children: lastContact }) }] : [],
    ...facts,
    ...channels.filter((channel) => shown(channel.value)).map((channel) => {
      const external = channel.external ?? (channel.href ? isWebLink(channel.href) : false);
      return {
        label: channel.label,
        value: /* @__PURE__ */ jsxs(
          Stack,
          {
            "data-slot": "record-follow-up-channel",
            "data-channel": channel.kind,
            direction: "horizontal",
            gap: "xs",
            align: "center",
            justify: "between",
            minWidth: "zero",
            onClick: stay,
            children: [
              channel.href ? /* @__PURE__ */ jsx(
                Anchor,
                {
                  href: channel.href,
                  variant: "text",
                  className: `min-w-0 ${WRAP}`,
                  ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                  children: channel.value
                }
              ) : /* @__PURE__ */ jsx("span", { className: `min-w-0 ${WRAP}`, children: channel.value }),
              channel.copyText ? /* @__PURE__ */ jsx(
                CopyButton,
                {
                  text: channel.copyText,
                  size: "icon-sm",
                  variant: "ghost",
                  shrink: true,
                  "aria-label": channelText.copy(channel.label),
                  title: channelText.copy(channel.label),
                  className: COARSE_POINTER_TOUCH_TARGET,
                  onCopied: (success) => setSaid((current) => ({
                    words: success ? channelText.copied(channel.label) : channelText.copyFailed(channel.label),
                    count: (current?.count ?? 0) + 1
                  }))
                }
              ) : null
            ]
          }
        )
      };
    })
  ];
  const controls = done ? /* @__PURE__ */ jsx(CandidateReviewActionRow, { isolateClicks: true, children: /* @__PURE__ */ jsx(
    Stack,
    {
      "data-slot": "record-follow-up-notice",
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      minWidth: "zero",
      textSize: "sm",
      className: `${WRAP} ${COARSE_POINTER_TOUCH_TARGETS_WITHIN}`,
      children: notice
    }
  ) }) : draft || shown(actions) || shown(log) ? /* @__PURE__ */ jsxs(Fragment, { children: [
    draft ? (
      // The card's inset is the section's; the draft inside it has none of its own,
      // so its title, its Copy and its email version share one left edge.
      /* @__PURE__ */ jsx(
        PanelSection,
        {
          padding: "none",
          paddingX: "lg",
          paddingTop: "md",
          paddingBottom: "md",
          border: shown(actions) || shown(log) ? "bottom" : "none",
          onClick: stay,
          children: /* @__PURE__ */ jsxs(Stack, { "data-slot": "record-follow-up-draft", gap: "sm", minWidth: "zero", className: WRAP, children: [
            /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", justify: "between", align: "center", gap: "sm", wrap: true, minWidth: "zero", children: [
              /* @__PURE__ */ jsxs(Text, { size: "sm", weight: "medium", minWidth: "zero", children: [
                draft.title,
                shown(draft.when) ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
                  draft.when
                ] }) : null
              ] }),
              draft.onEdit ? /* @__PURE__ */ jsxs(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "ghost",
                  className: COARSE_POINTER_TOUCH_TARGET,
                  onClick: () => draft.onEdit?.(),
                  children: [
                    /* @__PURE__ */ jsx(Icon, { icon: Pencil, size: "sm" }),
                    text.editDraft
                  ]
                }
              ) : null
            ] }),
            draft.subject && !draft.email ? /* @__PURE__ */ jsx(CopyBlock, { text: draft.subject, label: text.copySubject, copiedLabel: text.copied, emphasis: "quiet" }) : null,
            /* @__PURE__ */ jsx(CopyBlock, { text: draft.message, label: text.copyMessage, copiedLabel: text.copied, emphasis: "primary" }),
            draft.email ? /* @__PURE__ */ jsxs(
              CollapsibleSection,
              {
                title: text.emailVersion,
                density: "compact",
                inset: "none",
                triggerClassName: COARSE_POINTER_TOUCH_TARGET,
                children: [
                  draft.subject ? /* @__PURE__ */ jsx(CopyBlock, { text: draft.subject, label: text.copySubject, copiedLabel: text.copied, emphasis: "quiet" }) : null,
                  /* @__PURE__ */ jsx(CopyBlock, { text: draft.email, label: text.copyEmail, copiedLabel: text.copied, emphasis: "quiet" })
                ]
              }
            ) : null
          ] })
        }
      )
    ) : null,
    shown(actions) || shown(log) ? /* @__PURE__ */ jsx(
      CandidateReviewActionRow,
      {
        isolateClicks: true,
        trailing: shown(log) && shown(actions) ? /* @__PURE__ */ jsx(
          Stack,
          {
            "data-slot": "record-follow-up-actions",
            direction: "horizontal",
            gap: "sm",
            align: "center",
            wrap: true,
            minWidth: "zero",
            className: COARSE_POINTER_TOUCH_TARGETS_WITHIN,
            children: actions
          }
        ) : void 0,
        children: shown(log) ? /* @__PURE__ */ jsx(Stack, { "data-slot": "record-follow-up-log", gap: "sm", minWidth: "zero", className: COARSE_POINTER_TOUCH_TARGETS_WITHIN, children: log }) : /* @__PURE__ */ jsx(
          Stack,
          {
            "data-slot": "record-follow-up-actions",
            direction: "horizontal",
            gap: "sm",
            align: "center",
            wrap: true,
            minWidth: "zero",
            className: COARSE_POINTER_TOUCH_TARGETS_WITHIN,
            children: actions
          }
        )
      }
    ) : null
  ] }) : void 0;
  return /* @__PURE__ */ jsx(
    RecordReviewCard,
    {
      "data-slot": "record-follow-up-card",
      "data-urgency": reason.urgency ?? "none",
      "data-done": done || void 0,
      "aria-label": name,
      ...props,
      name: /* @__PURE__ */ jsx("span", { className: WRAP, children: name }),
      titleLevel,
      avatar: shown(avatar) ? avatar : /* @__PURE__ */ jsx(PersonAvatar, { name, photoUrl, size: 40, decorative: true }),
      cover,
      coverSeed: coverSeed ?? name,
      coverSize,
      headline: headline ? /* @__PURE__ */ jsx("span", { className: WRAP, children: headline }) : void 0,
      headerActions: reachable.length > 0 ? (
        // Quiet glyphs, as a review card's header has: a link each, named for the channel and the person.
        /* @__PURE__ */ jsx(CandidateHeaderActions, { role: "group", "aria-label": channelText.group, children: reachable.map((channel, index) => {
          const external = channel.external ?? isWebLink(channel.href);
          const label = text.reach(channel.label, name);
          return (
            // Two channels can share a kind (two phone numbers), so the position keys them.
            /* @__PURE__ */ jsx(Button, { asChild: true, variant: "quiet", size: "icon-sm", shrink: true, className: COARSE_POINTER_TOUCH_TARGET, children: /* @__PURE__ */ jsx(
              Anchor,
              {
                href: channel.href,
                "data-channel": channel.kind,
                title: label,
                "aria-label": label,
                ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                onClick: stay,
                children: /* @__PURE__ */ jsx(Icon, { icon: channel.icon, size: "md" })
              }
            ) }, `${index}:${channel.kind}`)
          );
        }) })
      ) : void 0,
      facts: rows,
      factsLayout: "columns",
      insight: {
        label: text.why,
        value: /* @__PURE__ */ jsxs(Stack, { gap: "md", minWidth: "zero", children: [
          /* @__PURE__ */ jsx(RecordNextStep, { size: "default", ...reason, labels: text.reason }),
          messages.length > 0 ? /* @__PURE__ */ jsx(Stack, { as: "ul", "data-slot": "record-follow-up-messages", "aria-label": text.messages, gap: "md", minWidth: "zero", children: messages.map((message) => /* @__PURE__ */ jsxs(Stack, { as: "li", gap: "xs", minWidth: "zero", children: [
            /* @__PURE__ */ jsxs(Text, { size: "sm", tone: "muted", className: WRAP, children: [
              message.label,
              shown(message.when) ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
                message.when
              ] }) : null
            ] }),
            message.body ? /* @__PURE__ */ jsx(Text, { size: "sm", whitespace: "pre-wrap", className: `line-clamp-4 ${WRAP}`, children: message.body }) : null
          ] }, message.id)) }) : null,
          /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: said ? /* @__PURE__ */ jsx("span", { children: said.words }, said.count) : null })
        ] })
      },
      actions: controls,
      onSelect: onOpen ? () => onOpen() : void 0,
      selectLabel: text.openName(name)
    }
  );
}
var ROW_LABELS = {
  choiceName: (label, name) => `${label}: ${name}`,
  failed: "That didn't save. Try again."
};
function RecordFollowUpRow({
  name,
  company,
  detail,
  choices,
  border = "top",
  as = "div",
  labels,
  ...props
}) {
  const text = { ...ROW_LABELS, ...labels };
  const { pendingArgs, failure, run } = useLatestCall((choice) => choice.onSelect());
  const pendingId = pendingArgs ? pendingArgs[0].id : null;
  const busy = pendingArgs !== null;
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      as,
      "data-slot": "record-follow-up-row",
      "aria-busy": busy || void 0,
      gap: "xs",
      minWidth: "zero",
      border: border === "top" ? "top" : "none",
      paddingTop: border === "top" ? "md" : "none",
      ...props,
      children: [
        /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", justify: "between", align: "center", gap: "sm", wrap: true, minWidth: "zero", children: [
          /* @__PURE__ */ jsxs(Stack, { gap: "xs", minWidth: "zero", grow: true, className: "basis-60", children: [
            /* @__PURE__ */ jsxs(Text, { size: "sm", weight: "semibold", className: WRAP, children: [
              name,
              shown(company) ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
                company
              ] }) : null
            ] }),
            shown(detail) ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", className: WRAP, children: detail }) : null
          ] }),
          choices.length > 0 ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, minWidth: "zero", children: choices.map((choice) => {
            const pending = pendingId === choice.id;
            return /* @__PURE__ */ jsxs(
              Button,
              {
                type: "button",
                size: "sm",
                variant: choice.isSuggested ? "default" : "outline",
                "data-choice": choice.id,
                "data-suggested": choice.isSuggested || void 0,
                disabled: choice.disabled || busy,
                "aria-busy": pending || void 0,
                "aria-label": text.choiceName(choice.label, name),
                className: COARSE_POINTER_TOUCH_TARGET,
                onClick: (event) => {
                  event.stopPropagation();
                  run(choice);
                },
                children: [
                  pending ? /* @__PURE__ */ jsx(Icon, { icon: Loader2, size: "sm", spin: true }) : null,
                  choice.label
                ]
              },
              choice.id
            );
          }) }) : null
        ] }),
        failure ? /* @__PURE__ */ jsx(Text, { size: "xs", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
      ]
    }
  );
}

export {
  RecordFollowUpCard,
  RecordFollowUpRow
};
