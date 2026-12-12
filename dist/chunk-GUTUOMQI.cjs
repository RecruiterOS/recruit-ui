"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkGISXFPJUcjs = require('./chunk-GISXFPJU.cjs');


var _chunkQVKO6VA4cjs = require('./chunk-QVKO6VA4.cjs');



var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkX6GX3U3Xcjs = require('./chunk-X6GX3U3X.cjs');

// src/recruit/record-follow-up.tsx
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _collapsiblesection = require('@epicbagel/saas-kit/primitives/collapsible-section');
var _copyblock = require('@epicbagel/saas-kit/primitives/copy-block');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _personavatar = require('@epicbagel/saas-kit/primitives/person-avatar');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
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
  const nameId = _react.useId.call(void 0, );
  const done = shown(notice);
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _stack.Stack,
    {
      as: "article",
      "data-slot": "record-follow-up-card",
      "data-urgency": _nullishCoalesce(reason.urgency, () => ( "none")),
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
        _optionalChain([onClick, 'optionalCall', _ => _(event)]);
      },
      children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { padding: "lg", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "md", minWidth: "zero", children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", justify: "between", align: "start", gap: "sm", minWidth: "zero", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "start", minWidth: "zero", children: [
            shown(avatar) ? avatar : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _personavatar.PersonAvatar, { name, photoUrl, size: 40, decorative: true }),
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", minWidth: "zero", children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: nameId, level: 4, as: `h${titleLevel}`, className: WRAP, children: name }),
              headline ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "muted", className: WRAP, children: headline }) : null,
              shown(about) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", className: WRAP, "data-slot": "record-follow-up-about", children: about }) : null
            ] })
          ] }),
          onOpen ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _button.Button,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              shrink: true,
              "aria-label": text.openName(name),
              className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
              onClick: () => onOpen(),
              children: text.open
            }
          ) : null
        ] }),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkGISXFPJUcjs.RecordNextStep, { size: "default", ...reason, labels: text.reason }),
        shown(lastContact) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "muted", className: WRAP, "data-slot": "record-follow-up-last-contact", children: lastContact }) : null,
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
        channels.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkQVKO6VA4cjs.LeadContactChannels, { channels, labels: text.channels }) : null,
        done ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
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
        ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
          draft ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "record-follow-up-draft", gap: "sm", minWidth: "zero", className: WRAP, children: [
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
          ] }) : null,
          shown(actions) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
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
          ) : null,
          shown(log) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { "data-slot": "record-follow-up-log", gap: "sm", minWidth: "zero", className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN, children: log }) : null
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
