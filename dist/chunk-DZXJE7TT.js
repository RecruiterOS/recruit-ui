import {
  RecordNextStep
} from "./chunk-D3JUBHWZ.js";
import {
  LeadContactChannels
} from "./chunk-7ZPJC5LZ.js";
import {
  COARSE_POINTER_TOUCH_TARGET,
  COARSE_POINTER_TOUCH_TARGETS_WITHIN
} from "./chunk-YKEE5RQG.js";
import {
  useLatestCall
} from "./chunk-WMD6M2IP.js";

// src/recruit/record-follow-up.tsx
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
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var WRAP = "[overflow-wrap:anywhere]";
var CONTROL = "button, a, input, select, textarea, summary, label, [role='button'], [role='link']";
function shown(node) {
  return node != null && node !== false && node !== "";
}
var CARD_LABELS = {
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
  channels: {}
};
function RecordFollowUpCard({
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
}) {
  const text = { ...CARD_LABELS, ...labels };
  const nameId = useId();
  const done = shown(notice);
  return /* @__PURE__ */ jsx(
    Stack,
    {
      as: "article",
      "data-slot": "record-follow-up-card",
      "data-urgency": reason.urgency ?? "none",
      "data-done": done || void 0,
      "aria-labelledby": nameId,
      gap: "none",
      minWidth: "zero",
      ...props,
      onClick: (event) => {
        const control = event.target instanceof Element ? event.target.closest(CONTROL) : null;
        if (control && control !== event.currentTarget && event.currentTarget.contains(control)) {
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      },
      children: /* @__PURE__ */ jsx(Card, { padding: "lg", children: /* @__PURE__ */ jsxs(Stack, { gap: "md", minWidth: "zero", children: [
        /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", justify: "between", align: "start", gap: "sm", minWidth: "zero", children: [
          /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "start", minWidth: "zero", children: [
            shown(avatar) ? avatar : /* @__PURE__ */ jsx(PersonAvatar, { name, photoUrl, size: 40, decorative: true }),
            /* @__PURE__ */ jsxs(Stack, { gap: "xs", minWidth: "zero", children: [
              /* @__PURE__ */ jsx(Heading, { id: nameId, level: 4, as: `h${titleLevel}`, className: WRAP, children: name }),
              headline ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", className: WRAP, children: headline }) : null,
              shown(about) ? /* @__PURE__ */ jsx(Text, { size: "sm", className: WRAP, "data-slot": "record-follow-up-about", children: about }) : null
            ] })
          ] }),
          onOpen ? /* @__PURE__ */ jsx(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              shrink: true,
              "aria-label": text.openName(name),
              className: COARSE_POINTER_TOUCH_TARGET,
              onClick: () => onOpen(),
              children: text.open
            }
          ) : null
        ] }),
        /* @__PURE__ */ jsx(RecordNextStep, { size: "default", ...reason, labels: text.reason }),
        shown(lastContact) ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", className: WRAP, "data-slot": "record-follow-up-last-contact", children: lastContact }) : null,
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
        channels.length > 0 ? /* @__PURE__ */ jsx(LeadContactChannels, { channels, labels: text.channels }) : null,
        done ? /* @__PURE__ */ jsx(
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
        ) : /* @__PURE__ */ jsxs(Fragment, { children: [
          draft ? /* @__PURE__ */ jsxs(Stack, { "data-slot": "record-follow-up-draft", gap: "sm", minWidth: "zero", className: WRAP, children: [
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
          ] }) : null,
          shown(actions) ? /* @__PURE__ */ jsx(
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
          ) : null,
          shown(log) ? /* @__PURE__ */ jsx(Stack, { "data-slot": "record-follow-up-log", gap: "sm", minWidth: "zero", className: COARSE_POINTER_TOUCH_TARGETS_WITHIN, children: log }) : null
        ] })
      ] }) })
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
