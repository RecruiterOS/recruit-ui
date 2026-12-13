"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkF7ISE4HQcjs = require('./chunk-F7ISE4HQ.cjs');


var _chunk4SKM76FLcjs = require('./chunk-4SKM76FL.cjs');


var _chunkVMUHDHJGcjs = require('./chunk-VMUHDHJG.cjs');



var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkFD7AIJUZcjs = require('./chunk-FD7AIJUZ.cjs');


var _chunkX6GX3U3Xcjs = require('./chunk-X6GX3U3X.cjs');

// src/recruit/record-follow-up.tsx
var _anchor = require('@epicbagel/saas-kit/primitives/anchor');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _collapsiblesection = require('@epicbagel/saas-kit/primitives/collapsible-section');
var _copyblock = require('@epicbagel/saas-kit/primitives/copy-block');
var _copybutton = require('@epicbagel/saas-kit/primitives/copy-button');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _panelsection = require('@epicbagel/saas-kit/primitives/panel-section');
var _personavatar = require('@epicbagel/saas-kit/primitives/person-avatar');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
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
  const [said, setSaid] = _react.useState.call(void 0, null);
  const done = shown(notice);
  const reachable = channels.filter((channel) => channel.href);
  const rows = [
    ...shown(about) ? [{ label: text.about, value: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: WRAP, children: about }) }] : [],
    ...shown(lastContact) ? [{ label: text.lastContact, value: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: WRAP, children: lastContact }) }] : [],
    ...facts,
    ...channels.filter((channel) => shown(channel.value)).map((channel) => {
      const external = _nullishCoalesce(channel.external, () => ( (channel.href ? isWebLink(channel.href) : false)));
      return {
        label: channel.label,
        value: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _stack.Stack,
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
              channel.href ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _anchor.Anchor,
                {
                  href: channel.href,
                  variant: "text",
                  className: `min-w-0 ${WRAP}`,
                  ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                  children: channel.value
                }
              ) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: `min-w-0 ${WRAP}`, children: channel.value }),
              channel.copyText ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _copybutton.CopyButton,
                {
                  text: channel.copyText,
                  size: "icon-sm",
                  variant: "ghost",
                  shrink: true,
                  "aria-label": channelText.copy(channel.label),
                  title: channelText.copy(channel.label),
                  className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                  onCopied: (success) => setSaid((current) => ({
                    words: success ? channelText.copied(channel.label) : channelText.copyFailed(channel.label),
                    count: (_nullishCoalesce(_optionalChain([current, 'optionalAccess', _ => _.count]), () => ( 0))) + 1
                  }))
                }
              ) : null
            ]
          }
        )
      };
    })
  ];
  const controls = done ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkFD7AIJUZcjs.CandidateReviewActionRow, { isolateClicks: true, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _stack.Stack,
    {
      "data-slot": "record-follow-up-notice",
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      minWidth: "zero",
      textSize: "sm",
      className: `${WRAP} ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN}`,
      children: notice
    }
  ) }) : draft || shown(actions) || shown(log) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
    draft ? (
      // The card's inset is the section's; the draft inside it has none of its own,
      // so its title, its Copy and its email version share one left edge.
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _panelsection.PanelSection,
        {
          padding: "none",
          paddingX: "lg",
          paddingTop: "md",
          paddingBottom: "md",
          border: shown(actions) || shown(log) ? "bottom" : "none",
          onClick: stay,
          children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "record-follow-up-draft", gap: "sm", minWidth: "zero", className: WRAP, children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", justify: "between", align: "center", gap: "sm", wrap: true, minWidth: "zero", children: [
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { size: "sm", weight: "medium", minWidth: "zero", children: [
                draft.title,
                shown(draft.when) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }),
                  draft.when
                ] }) : null
              ] }),
              draft.onEdit ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _button.Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "ghost",
                  className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                  onClick: () => _optionalChain([draft, 'access', _2 => _2.onEdit, 'optionalCall', _3 => _3()]),
                  children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Pencil, size: "sm" }),
                    text.editDraft
                  ]
                }
              ) : null
            ] }),
            draft.subject && !draft.email ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _copyblock.CopyBlock, { text: draft.subject, label: text.copySubject, copiedLabel: text.copied, emphasis: "quiet" }) : null,
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _copyblock.CopyBlock, { text: draft.message, label: text.copyMessage, copiedLabel: text.copied, emphasis: "primary" }),
            draft.email ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _collapsiblesection.CollapsibleSection,
              {
                title: text.emailVersion,
                density: "compact",
                inset: "none",
                triggerClassName: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                children: [
                  draft.subject ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _copyblock.CopyBlock, { text: draft.subject, label: text.copySubject, copiedLabel: text.copied, emphasis: "quiet" }) : null,
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _copyblock.CopyBlock, { text: draft.email, label: text.copyEmail, copiedLabel: text.copied, emphasis: "quiet" })
                ]
              }
            ) : null
          ] })
        }
      )
    ) : null,
    shown(actions) || shown(log) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _chunkFD7AIJUZcjs.CandidateReviewActionRow,
      {
        isolateClicks: true,
        trailing: shown(log) && shown(actions) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
          _stack.Stack,
          {
            "data-slot": "record-follow-up-actions",
            direction: "horizontal",
            gap: "sm",
            align: "center",
            wrap: true,
            minWidth: "zero",
            className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN,
            children: actions
          }
        ) : void 0,
        children: shown(log) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { "data-slot": "record-follow-up-log", gap: "sm", minWidth: "zero", className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN, children: log }) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
          _stack.Stack,
          {
            "data-slot": "record-follow-up-actions",
            direction: "horizontal",
            gap: "sm",
            align: "center",
            wrap: true,
            minWidth: "zero",
            className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN,
            children: actions
          }
        )
      }
    ) : null
  ] }) : void 0;
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _chunk4SKM76FLcjs.RecordReviewCard,
    {
      "data-slot": "record-follow-up-card",
      "data-urgency": _nullishCoalesce(reason.urgency, () => ( "none")),
      "data-done": done || void 0,
      "aria-label": name,
      ...props,
      name: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: WRAP, children: name }),
      titleLevel,
      avatar: shown(avatar) ? avatar : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _personavatar.PersonAvatar, { name, photoUrl, size: 40, decorative: true }),
      cover,
      coverSeed: _nullishCoalesce(coverSeed, () => ( name)),
      coverSize,
      headline: headline ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: WRAP, children: headline }) : void 0,
      headerActions: reachable.length > 0 ? (
        // Quiet glyphs, as a review card's header has: a link each, named for the channel and the person.
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkVMUHDHJGcjs.CandidateHeaderActions, { role: "group", "aria-label": channelText.group, children: reachable.map((channel, index) => {
          const external = _nullishCoalesce(channel.external, () => ( isWebLink(channel.href)));
          const label = text.reach(channel.label, name);
          return (
            // Two channels can share a kind (two phone numbers), so the position keys them.
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { asChild: true, variant: "quiet", size: "icon-sm", shrink: true, className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
              _anchor.Anchor,
              {
                href: channel.href,
                "data-channel": channel.kind,
                title: label,
                "aria-label": label,
                ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                onClick: stay,
                children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: channel.icon, size: "md" })
              }
            ) }, `${index}:${channel.kind}`)
          );
        }) })
      ) : void 0,
      facts: rows,
      factsLayout: "columns",
      insight: {
        label: text.why,
        value: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "md", minWidth: "zero", children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkF7ISE4HQcjs.RecordNextStep, { size: "default", ...reason, labels: text.reason }),
          messages.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "ul", "data-slot": "record-follow-up-messages", "aria-label": text.messages, gap: "md", minWidth: "zero", children: messages.map((message) => /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "li", gap: "xs", minWidth: "zero", children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { size: "sm", tone: "muted", className: WRAP, children: [
              message.label,
              shown(message.when) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }),
                message.when
              ] }) : null
            ] }),
            message.body ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", whitespace: "pre-wrap", className: `line-clamp-4 ${WRAP}`, children: message.body }) : null
          ] }, message.id)) }) : null,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { role: "status", className: "sr-only", children: said ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { children: said.words }, said.count) : null })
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
  const { pendingArgs, failure, run } = _chunkX6GX3U3Xcjs.useLatestCall.call(void 0, (choice) => choice.onSelect());
  const pendingId = pendingArgs ? pendingArgs[0].id : null;
  const busy = pendingArgs !== null;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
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
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", justify: "between", align: "center", gap: "sm", wrap: true, minWidth: "zero", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", minWidth: "zero", grow: true, className: "basis-60", children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { size: "sm", weight: "semibold", className: WRAP, children: [
              name,
              shown(company) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }),
                company
              ] }) : null
            ] }),
            shown(detail) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "muted", className: WRAP, children: detail }) : null
          ] }),
          choices.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, minWidth: "zero", children: choices.map((choice) => {
            const pending = pendingId === choice.id;
            return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _button.Button,
              {
                type: "button",
                size: "sm",
                variant: choice.isSuggested ? "default" : "outline",
                "data-choice": choice.id,
                "data-suggested": choice.isSuggested || void 0,
                disabled: choice.disabled || busy,
                "aria-busy": pending || void 0,
                "aria-label": text.choiceName(choice.label, name),
                className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                onClick: (event) => {
                  event.stopPropagation();
                  run(choice);
                },
                children: [
                  pending ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Loader2, size: "sm", spin: true }) : null,
                  choice.label
                ]
              },
              choice.id
            );
          }) }) : null
        ] }),
        failure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "xs", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
      ]
    }
  );
}




exports.RecordFollowUpCard = RecordFollowUpCard; exports.RecordFollowUpRow = RecordFollowUpRow;
